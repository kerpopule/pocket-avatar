import Foundation
import Network

// A stable secure-context origin keeps IndexedDB across relaunches and supports
// worker modules, WebGPU and getUserMedia. No user state is served over HTTP.
final class Assets {
    static let origin = "http://127.0.0.1:49387"
    let queue = DispatchQueue(label: "me.darlow.assets")
    var listener: NWListener?
    let root = Bundle.main.resourceURL!.appendingPathComponent("Runtime").standardizedFileURL
    func start(_ ready: @escaping (Bool) -> Void) {
        do {
            let p = NWParameters.tcp
            p.requiredLocalEndpoint = .hostPort(host: "127.0.0.1", port: 49387)
            let server = try NWListener(using: p)
            listener = server
            server.stateUpdateHandler = { state in
                switch state {
                case .ready: DispatchQueue.main.async { ready(true) }
                case .failed: DispatchQueue.main.async { ready(false) }
                default: break
                }
            }
            server.newConnectionHandler = { [weak self] c in
                guard let self else { c.cancel(); return }
                c.start(queue: self.queue)
                self.receive(c, Data())
            }
            server.start(queue: queue)
        } catch { ready(false) }
    }
    func receive(_ c: NWConnection, _ soFar: Data) {
        c.receive(minimumIncompleteLength: 1, maximumLength: 16384) { data,_,end,error in
            guard let data, error == nil, soFar.count+data.count <= 32768 else { c.cancel(); return }
            let buf = soFar + data
            let text = String(decoding:buf,as:UTF8.self)
            guard text.contains("\r\n\r\n") else { if end { c.cancel() } else { self.receive(c,buf) }; return }
            let lines = text.components(separatedBy:"\r\n")
            let parts = lines[0].split(separator:" ")
            guard parts.count == 3, ["GET","HEAD"].contains(String(parts[0])), lines.contains(where:{$0.lowercased()=="host: 127.0.0.1:49387"}), let raw = parts[1].split(separator:"?").first?.removingPercentEncoding, raw.hasPrefix("/"), !raw.contains(".."), !raw.contains("\0") else { c.cancel(); return }
            let url = self.root.appendingPathComponent(raw == "/" ? "index.html" : raw).standardizedFileURL
            guard url.path.hasPrefix(self.root.path+"/"), let body = try? Data(contentsOf:url,options:.mappedIfSafe) else {
                print("Missing asset",url.lastPathComponent)
                c.send(content: Data("HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n".utf8), completion:.contentProcessed{_ in c.cancel()}); return
            }
            let type = ["html":"text/html; charset=utf-8","js":"text/javascript","mjs":"text/javascript","json":"application/json","css":"text/css","wasm":"application/wasm","png":"image/png","jpg":"image/jpeg","webp":"image/webp","mp4":"video/mp4","m4a":"audio/mp4","webmanifest":"application/manifest+json","txt":"text/plain; charset=utf-8"][url.pathExtension] ?? "application/octet-stream"
            var lo = 0, hi = body.count, status = "200 OK", range = ""
            if let r = lines.first(where:{$0.lowercased().hasPrefix("range: bytes=")}) {
                let pair = r.dropFirst(13).split(separator:"-",omittingEmptySubsequences:false)
                if pair.count == 2, let n = Int(pair[0]), n >= 0, n < hi {
                    lo = n
                    if let e = Int(pair[1]), e >= n, e < hi { hi = e+1 }
                    status = "206 Partial Content"; range = "Content-Range: bytes \(lo)-\(hi-1)/\(body.count)\r\n"
                }
            }
            let policy = "default-src 'self' data: blob:; connect-src 'self' blob: data:; script-src 'self' 'unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"
            let headers = "HTTP/1.1 \(status)\r\nContent-Type: \(type)\r\nContent-Length: \(hi-lo)\r\n\(range)Accept-Ranges: bytes\r\nCache-Control: no-store\r\nContent-Security-Policy: \(policy)\r\nCross-Origin-Resource-Policy: same-origin\r\nConnection: close\r\n\r\n"
            c.send(content:Data(headers.utf8),completion:.contentProcessed { err in
                if err != nil || parts[0] == "HEAD" { c.cancel(); return }
                self.send(c,body,lo,hi)
            })
        }
    }
    func send(_ c:NWConnection,_ body:Data,_ offset:Int,_ end:Int) {
        let next = min(end,offset+524288)
        c.send(content:body[offset..<next],completion:.contentProcessed { error in
            if error != nil || next == end { c.cancel() } else { self.send(c,body,next,end) }
        })
    }
    deinit { listener?.cancel() }
}
