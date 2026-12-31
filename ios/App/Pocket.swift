import UIKit
import WebKit
import AVFoundation

@main final class Pocket: UIResponder, UIApplicationDelegate {
    func application(_ application:UIApplication, configurationForConnecting session:UISceneSession, options:UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name:nil,sessionRole:session.role)
        config.delegateClass = Scene.self
        return config
    }
}
final class Scene: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let ws = scene as? UIWindowScene else { return }
        window = UIWindow(windowScene: ws)
        window?.rootViewController = Studio()
        window?.makeKeyAndVisible()
    }
}
final class Studio: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler, WKDownloadDelegate {
    let assets = Assets()
    var web: WKWebView!
    var movies = [WKDownload: URL]()
    let status = UIButton(type:.system)
    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }
    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red:0.045,green:0.055,blue:0.085,alpha:1)
        let cfg = WKWebViewConfiguration()
        cfg.allowsInlineMediaPlayback = true
        cfg.mediaTypesRequiringUserActionForPlayback = []
        cfg.userContentController.add(self,name:"credits")
        #if DEBUG
        cfg.userContentController.add(self,name:"audit")
        cfg.userContentController.addUserScript(WKUserScript(source:"window.addEventListener('error',e=>webkit.messageHandlers.audit.postMessage(e.message||'resource failure'));window.addEventListener('unhandledrejection',e=>webkit.messageHandlers.audit.postMessage(String(e.reason)))",injectionTime:.atDocumentStart,forMainFrameOnly:true))
        #endif
        web = WKWebView(frame:view.bounds,configuration:cfg)
        web.autoresizingMask = [.flexibleHeight,.flexibleWidth]
        web.navigationDelegate = self; web.uiDelegate = self
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        web.isOpaque = false
        web.backgroundColor = .clear
        view.addSubview(web)
        status.setTitle("Opening Pocket Avatar…",for:.normal)
        status.tintColor = .white
        status.frame = view.bounds
        status.autoresizingMask = [.flexibleWidth,.flexibleHeight]
        status.backgroundColor = view.backgroundColor
        status.addAction(UIAction { [weak self] _ in self?.load() },for:.touchUpInside)
        view.addSubview(status)
        NotificationCenter.default.addObserver(self, selector:#selector(pause),name:UIApplication.didEnterBackgroundNotification,object:nil)
        assets.start { [weak self] ok in if ok { self?.load() } else { self?.problem() } }
    }
    @objc func pause() {
        web.evaluateJavaScript("if(!document.getElementById('chat')?.hidden)document.getElementById('bye')?.click(); for(const id of ['cam','mic'])if(document.getElementById(id)?.open)document.getElementById(id+'-end')?.click()")
        web.pauseAllMediaPlayback()
    }
    func load() {
        guard assets.listener?.state == .ready else { assets.start { [weak self] ok in if ok { self?.load() } else { self?.problem() } }; return }
        web.load(URLRequest(url: URL(string:Assets.origin+"/")!,cachePolicy:.reloadIgnoringLocalCacheData))
    }
    func problem() { status.setTitle("Couldn’t open the studio. Tap to retry.",for:.normal); status.isHidden = false }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { problem() }
    func webView(_ webView:WKWebView,didFailProvisionalNavigation navigation:WKNavigation!,withError error:Error) { print(error.localizedDescription); problem() }
    func webView(_ webView:WKWebView,didFinish navigation:WKNavigation!) {
        status.isHidden = true
        #if DEBUG
        if ProcessInfo.processInfo.arguments.contains("-inspectStudio") {
            web.evaluateJavaScript("""
            const report = v=>webkit.messageHandlers.audit.postMessage(String(v));
            console.warn=(...a)=>report(a.join(' '));
            const check=setInterval(()=>{const get=id=>document.getElementById(id); if(get('save').hidden)return;clearInterval(check);get('save').click();get('text').value='What is the capital of France?';get('ask-here').click()},500);
            setInterval(()=>report(document.getElementById('text').value+' '+document.getElementById('ask-here')?.innerText),4000);
            report('secure='+isSecureContext+' gpu='+!!navigator.gpu+' audio='+!!navigator.mediaDevices);
            let n=0;const clock=setInterval(()=>{const get=id=>document.getElementById(id);report([get('people').childElementCount,get('news').textContent,get('stage').width,get('mind').innerText,get('made').duration,get('save').hidden].join('|'));if(++n>40)clearInterval(clock)},2000);
            setTimeout(()=>{document.getElementById('t-talk').click();document.getElementById('text').value='Hello. This is Pocket Avatar speaking from my phone.';document.getElementById('speak').click()},4000)
            """)
        }
        #endif
    }
    func webView(_ webView:WKWebView,decidePolicyFor action:WKNavigationAction,decisionHandler:@escaping (WKNavigationActionPolicy)->Void) {
        let path = action.request.url?.absoluteString ?? ""
        if action.shouldPerformDownload && path.hasPrefix("blob:"+Assets.origin+"/") { decisionHandler(.download) }
        else { decisionHandler(path == Assets.origin+"/" ? .allow : .cancel) }
    }
    func webView(_ webView:WKWebView,requestMediaCapturePermissionFor origin:WKSecurityOrigin,initiatedByFrame frame:WKFrameInfo,type:WKMediaCaptureType,decisionHandler:@escaping(WKPermissionDecision)->Void) {
        decisionHandler(frame.isMainFrame && origin.host == "127.0.0.1" && origin.port == 49387 ? .grant : .deny)
    }
    func webView(_ webView:WKWebView,navigationAction:WKNavigationAction,didBecome download:WKDownload) { download.delegate = self }
    func download(_ download:WKDownload,decideDestinationUsing response:URLResponse,suggestedFilename:String,completionHandler:@escaping(URL?)->Void) {
        let path = FileManager.default.temporaryDirectory.appendingPathComponent("Avatar-\(UUID().uuidString).mp4")
        movies[download] = path; completionHandler(path)
    }
    func downloadDidFinish(_ download:WKDownload) {
        guard let url = movies.removeValue(forKey:download) else { return }
        #if DEBUG
        if ProcessInfo.processInfo.arguments.contains("-inspectStudio") {
            let dest = FileManager.default.urls(for:.documentDirectory,in:.userDomainMask)[0].appendingPathComponent("audit-\(UUID().uuidString).mp4")
            try? FileManager.default.moveItem(at:url,to:dest)
            return
        }
        #endif
        let share = UIActivityViewController(activityItems:[url],applicationActivities:nil)
        share.completionWithItemsHandler = { _,_,_,_ in try? FileManager.default.removeItem(at:url) }
        share.popoverPresentationController?.sourceView = view
        present(share,animated:true)
    }
    func download(_ download:WKDownload,didFailWithError error:Error,resumeData:Data?) {
        if let url = movies.removeValue(forKey:download) { try? FileManager.default.removeItem(at:url) }
        let alert = UIAlertController(title:"Couldn’t share the video",message:error.localizedDescription,preferredStyle:.alert)
        alert.addAction(UIAlertAction(title:"OK",style:.default)); present(alert,animated:true)
    }
    func userContentController(_ controller:WKUserContentController,didReceive message:WKScriptMessage) {
        guard message.frameInfo.isMainFrame else { return }
        if message.name == "audit" { print("Studio:",message.body); fflush(stdout); return }
        let vc = UIViewController(); vc.title = "On this iPhone"
        let text = UITextView(); text.isEditable = false; text.font = .preferredFont(forTextStyle:.body)
        text.textContainerInset = .init(top:16,left:16,bottom:32,right:16)
        text.text = "Pocket Avatar • 1.0\n\nFaces, voices, hearing and the Liquid AI LFM2.5-VL-450M model are included. No account or connection is needed. AI answers can be wrong.\n\n" + ((try? String(contentsOf:assets.root.appendingPathComponent("Credits.txt"),encoding:.utf8)) ?? "")
        vc.view = text
        vc.navigationItem.rightBarButtonItem = UIBarButtonItem(systemItem:.done,primaryAction:UIAction { [weak vc] _ in vc?.dismiss(animated:true) })
        present(UINavigationController(rootViewController:vc),animated:true)
    }
}
