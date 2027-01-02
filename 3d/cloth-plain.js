  var bufferView;
  var base64ReverseLookup = new Uint8Array(123);
  for (var i = 25; i >= 0; --i) {
    base64ReverseLookup[48+i] = 52+i;
    base64ReverseLookup[65+i] = i;
    base64ReverseLookup[97+i] = 26+i;
  }
  base64ReverseLookup[43] = 62;
  base64ReverseLookup[47] = 63;
  function base64DecodeToExistingUint8Array(uint8Array, offset, b64) {
    var b1, b2, i = 0, j = offset, bLength = b64.length, end = offset + (bLength*3>>2) - (b64[bLength-2] == '=') - (b64[bLength-1] == '=');
    for (; i < bLength; i += 4) {
      b1 = base64ReverseLookup[b64.charCodeAt(i+1)];
      b2 = base64ReverseLookup[b64.charCodeAt(i+2)];
      uint8Array[j++] = base64ReverseLookup[b64.charCodeAt(i)] << 2 | b1 >> 4;
      if (j < end) uint8Array[j++] = b1 << 4 | b2 >> 2;
      if (j < end) uint8Array[j++] = b2 << 6 | base64ReverseLookup[b64.charCodeAt(i+3)];
    }
  }
function initActiveSegments(imports) {
  base64DecodeToExistingUint8Array(bufferView, 1026, "gD8=");
}
function asmFunc(imports) {
 var buffer = new ArrayBuffer(8388608);
 var HEAP8 = new Int8Array(buffer);
 var HEAP16 = new Int16Array(buffer);
 var HEAP32 = new Int32Array(buffer);
 var HEAPU8 = new Uint8Array(buffer);
 var HEAPU16 = new Uint16Array(buffer);
 var HEAPU32 = new Uint32Array(buffer);
 var HEAPF32 = new Float32Array(buffer);
 var HEAPF64 = new Float64Array(buffer);
 var Math_imul = Math.imul;
 var Math_fround = Math.fround;
 var Math_abs = Math.abs;
 var Math_clz32 = Math.clz32;
 var Math_min = Math.min;
 var Math_max = Math.max;
 var Math_floor = Math.floor;
 var Math_ceil = Math.ceil;
 var Math_trunc = Math.trunc;
 var Math_sqrt = Math.sqrt;
 var __stack_pointer = 134768;
 function mark() {
  var $0 = 0;
  $0 = HEAP32[260];
  if (!$0) {
   HEAP32[260] = 134768;
   $0 = 134768;
  }
  return $0 | 0;
 }
 
 function release($0) {
  $0 = $0 | 0;
  HEAP32[260] = $0;
 }
 
 function memset($0, $1, $2) {
  var $3 = 0;
  if ($2) {
   $3 = $0;
   while (1) {
    HEAP8[$3 | 0] = $1;
    $3 = $3 + 1 | 0;
    $2 = $2 - 1 | 0;
    if ($2) {
     continue
    }
    break;
   };
  }
  return $0;
 }
 
 function setup($0, $1, $2, $3, $4, $5, $6) {
  $0 = $0 | 0;
  $1 = $1 | 0;
  $2 = $2 | 0;
  $3 = $3 | 0;
  $4 = $4 | 0;
  $5 = $5 | 0;
  $6 = $6 | 0;
  var $7 = 0, $8 = 0, $9 = 0, wasm2js_i32$0 = 0, wasm2js_i32$1 = 0;
  HEAP32[262] = $1;
  HEAP32[261] = $0;
  HEAP32[263] = $2;
  HEAP32[264] = $3;
  HEAP32[265] = $4;
  HEAP32[266] = $5;
  HEAP32[267] = $6;
  HEAP32[268] = 0;
  HEAP32[275] = 0;
  $8 = Math_imul($0, 12);
  (wasm2js_i32$0 = 1120, wasm2js_i32$1 = al($8 + 16 | 0)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1124, wasm2js_i32$1 = al($8)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1128, wasm2js_i32$1 = al($8)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  $7 = $0 << 2;
  (wasm2js_i32$0 = 1132, wasm2js_i32$1 = al($7)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1136, wasm2js_i32$1 = al($8)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  $9 = $2 << 2;
  (wasm2js_i32$0 = 1140, wasm2js_i32$1 = al($9)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1144, wasm2js_i32$1 = al($9)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1148, wasm2js_i32$1 = al($2 << 3)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1152, wasm2js_i32$1 = al(Math_imul($1, 12))), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1156, wasm2js_i32$1 = al($7)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1160, wasm2js_i32$1 = al($7)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1164, wasm2js_i32$1 = al($7)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1168, wasm2js_i32$1 = al($7)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1172, wasm2js_i32$1 = al($8)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  $1 = Math_imul($3, 12);
  (wasm2js_i32$0 = 1176, wasm2js_i32$1 = al($1)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1180, wasm2js_i32$1 = al($3 << 4)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  $9 = $3 << 2;
  (wasm2js_i32$0 = 1184, wasm2js_i32$1 = al($9)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1188, wasm2js_i32$1 = al($3)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1192, wasm2js_i32$1 = al($1)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1196, wasm2js_i32$1 = al($1)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1200, wasm2js_i32$1 = al($1)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1204, wasm2js_i32$1 = al($1)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  $1 = Math_imul($4, 12);
  (wasm2js_i32$0 = 1208, wasm2js_i32$1 = al($1)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1212, wasm2js_i32$1 = al(Math_imul($5, 48))), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1216, wasm2js_i32$1 = al($9 + 4 | 0)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1220, wasm2js_i32$1 = al($1)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1224, wasm2js_i32$1 = al($0)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1228, wasm2js_i32$1 = al($2 + 4 | 0)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1232, wasm2js_i32$1 = al(($2 >>> 2 | 0) + 2 | 0)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1236, wasm2js_i32$1 = al($0)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  $1 = $6 << 2;
  (wasm2js_i32$0 = 1240, wasm2js_i32$1 = al($1)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1244, wasm2js_i32$1 = al($1)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1248, wasm2js_i32$1 = al($1)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1252, wasm2js_i32$1 = al($6 << 3)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1256, wasm2js_i32$1 = al(Math_imul($6, 24))), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  $1 = Math_imul($0, 24);
  (wasm2js_i32$0 = 1260, wasm2js_i32$1 = al($1)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1264, wasm2js_i32$1 = al($1)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1268, wasm2js_i32$1 = al($1)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1272, wasm2js_i32$1 = al($1)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1276, wasm2js_i32$1 = al($0 << 1)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1280, wasm2js_i32$1 = al($7)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  al($8);
  al($7);
  $1 = al($0);
  HEAP32[322] = Math_imul($0, 10);
  HEAP32[321] = $1;
  (wasm2js_i32$0 = 1292, wasm2js_i32$1 = al(Math_imul($0, 80))), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1296, wasm2js_i32$1 = al(65540)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1300, wasm2js_i32$1 = al(($0 >>> 0 > $3 >>> 0 ? $0 : $3) << 2)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 1304, wasm2js_i32$1 = al($2 << 4)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  $0 = al($7 + 4 | 0);
  HEAP32[344] = 1035489772;
  HEAP32[345] = 916964780;
  HEAP32[342] = 1036831949;
  HEAP32[343] = 1022739087;
  HEAP32[340] = 1051931443;
  HEAP32[341] = 1050253722;
  HEAP32[338] = 999519420;
  HEAP32[339] = 1096810496;
  HEAP32[335] = 1006834287;
  HEAP32[336] = 1055286886;
  HEAP32[330] = 1065353216;
  HEAP32[331] = 1065353216;
  HEAP32[328] = 1092416963;
  HEAP32[329] = 1058642330;
  HEAP32[327] = $0;
  return 0;
 }
 
 function al($0) {
  var $1 = 0, $2 = 0, $3 = 0;
  $1 = HEAP32[260];
  $1 = ($1 ? $1 : 134768) + 15 & -16;
  $2 = $1 + $0 | 0;
  HEAP32[260] = $2;
  $3 = __wasm_memory_size();
  $2 = $2 + 65535 >>> 16 | 0;
  if ($3 >>> 0 < $2 >>> 0) {
   __wasm_memory_grow(($2 - $3 | 0) + 16 | 0)
  }
  if ($0) {
   memset($1, 0, $0)
  }
  return $1;
 }
 
 function ptr($0) {
  $0 = $0 | 0;
  var $1 = 0, $2 = 0;
  $1 = __stack_pointer - 144 | 0;
  __stack_pointer = $1;
  HEAP32[$1 >> 2] = HEAP32[280];
  HEAP32[$1 + 4 >> 2] = HEAP32[282];
  HEAP32[$1 + 8 >> 2] = HEAP32[283];
  HEAP32[$1 + 12 >> 2] = HEAP32[284];
  HEAP32[$1 + 16 >> 2] = HEAP32[285];
  HEAP32[$1 + 20 >> 2] = HEAP32[286];
  HEAP32[$1 + 24 >> 2] = HEAP32[287];
  HEAP32[$1 + 28 >> 2] = HEAP32[288];
  HEAP32[$1 + 32 >> 2] = HEAP32[294];
  HEAP32[$1 + 36 >> 2] = HEAP32[296];
  HEAP32[$1 + 40 >> 2] = HEAP32[295];
  HEAP32[$1 + 44 >> 2] = HEAP32[302];
  HEAP32[$1 + 48 >> 2] = HEAP32[297];
  HEAP32[$1 + 52 >> 2] = HEAP32[303];
  HEAP32[$1 + 56 >> 2] = HEAP32[306];
  HEAP32[$1 + 60 >> 2] = HEAP32[307];
  HEAP32[$1 + 64 >> 2] = HEAP32[310];
  HEAP32[$1 + 68 >> 2] = HEAP32[311];
  HEAP32[$1 + 72 >> 2] = HEAP32[312];
  HEAP32[$1 + 76 >> 2] = HEAP32[313];
  HEAP32[$1 + 80 >> 2] = HEAP32[289];
  $2 = HEAP32[290];
  HEAP32[$1 + 88 >> 2] = 1312;
  HEAP32[$1 + 84 >> 2] = $2;
  HEAP32[$1 + 92 >> 2] = HEAP32[299];
  HEAP32[$1 + 96 >> 2] = HEAP32[301];
  HEAP32[$1 + 100 >> 2] = HEAP32[281];
  HEAP32[$1 + 104 >> 2] = HEAP32[293];
  $2 = HEAP32[291];
  HEAP32[$1 + 128 >> 2] = 2992;
  HEAP32[$1 + 124 >> 2] = 1088;
  HEAP32[$1 + 120 >> 2] = 2976;
  HEAP32[$1 + 116 >> 2] = 1824;
  HEAP32[$1 + 112 >> 2] = 1440;
  HEAP32[$1 + 108 >> 2] = $2;
  HEAP32[$1 + 132 >> 2] = HEAP32[292];
  __stack_pointer = $1 + 144 | 0;
  return HEAP32[($0 << 2) + $1 >> 2];
 }
 
 function normals() {
  var $0 = 0, $1 = Math_fround(0), $2 = 0, $3 = Math_fround(0), $4 = Math_fround(0), $5 = 0, $6 = 0, $7 = 0, $8 = 0, $9 = 0, $10 = 0, $11 = Math_fround(0), $12 = Math_fround(0), $13 = 0, $14 = 0, $15 = 0, $16 = 0, $17 = Math_fround(0), $18 = Math_fround(0), $19 = 0;
  $5 = __stack_pointer - 16 | 0;
  __stack_pointer = $5;
  $6 = HEAP32[261];
  if ($6) {
   $0 = Math_imul($6, 3);
   memset(HEAP32[284], 0, ($0 >>> 0 <= 1 ? 1 : $0) << 2);
  }
  $15 = HEAP32[262];
  if ($15) {
   $7 = HEAP32[284];
   $14 = HEAP32[280];
   $19 = HEAP32[288];
   while (1) {
    $0 = Math_imul($8, 12) + $19 | 0;
    $13 = Math_imul(HEAP32[$0 + 4 >> 2], 12);
    $9 = $13 + $14 | 0;
    $4 = HEAPF32[$9 + 8 >> 2];
    $2 = Math_imul(HEAP32[$0 >> 2], 12);
    $10 = $2 + $14 | 0;
    $1 = HEAPF32[$10 + 8 >> 2];
    $16 = Math_imul(HEAP32[$0 + 8 >> 2], 12);
    $0 = $16 + $14 | 0;
    $11 = HEAPF32[$0 + 8 >> 2];
    $3 = HEAPF32[$10 + 4 >> 2];
    $17 = Math_fround(HEAPF32[$0 + 4 >> 2] - $3);
    $12 = HEAPF32[$10 >> 2];
    $18 = Math_fround(HEAPF32[$9 >> 2] - $12);
    $12 = Math_fround(HEAPF32[$0 >> 2] - $12);
    $3 = Math_fround(HEAPF32[$9 + 4 >> 2] - $3);
    HEAPF32[$5 + 12 >> 2] = Math_fround($17 * $18) - Math_fround($12 * $3);
    $4 = Math_fround($4 - $1);
    $1 = Math_fround($11 - $1);
    HEAPF32[$5 + 8 >> 2] = Math_fround($12 * $4) - Math_fround($1 * $18);
    HEAPF32[$5 + 4 >> 2] = Math_fround($1 * $3) - Math_fround($17 * $4);
    $9 = $2 + $7 | 0;
    $10 = $7 + $16 | 0;
    $13 = $7 + $13 | 0;
    $0 = 0;
    while (1) {
     $2 = $0 + $9 | 0;
     $1 = HEAPF32[($5 + 4 | 0) + $0 >> 2];
     HEAPF32[$2 >> 2] = HEAPF32[$2 >> 2] + $1;
     $2 = $0 + $13 | 0;
     HEAPF32[$2 >> 2] = $1 + HEAPF32[$2 >> 2];
     $2 = $0 + $10 | 0;
     HEAPF32[$2 >> 2] = $1 + HEAPF32[$2 >> 2];
     $0 = $0 + 4 | 0;
     if (($0 | 0) != 12) {
      continue
     }
     break;
    };
    $8 = $8 + 1 | 0;
    if (($8 | 0) != ($15 | 0)) {
     continue
    }
    break;
   };
  }
  if ($6) {
   $0 = HEAP32[284];
   while (1) {
    $4 = HEAPF32[$0 >> 2];
    $8 = $0 + 4 | 0;
    $11 = HEAPF32[$8 >> 2];
    $7 = $0 + 8 | 0;
    $3 = HEAPF32[$7 >> 2];
    $1 = Math_fround(Math_fround(1.0) / Math_fround(Math_sqrt(Math_fround(Math_fround(Math_fround(Math_fround($4 * $4) + Math_fround(9.999999682655225e-21)) + Math_fround($11 * $11)) + Math_fround($3 * $3)))));
    HEAPF32[$7 >> 2] = $1 * $3;
    HEAPF32[$8 >> 2] = $1 * $11;
    HEAPF32[$0 >> 2] = $1 * $4;
    $0 = $0 + 12 | 0;
    $6 = $6 - 1 | 0;
    if ($6) {
     continue
    }
    break;
   };
  }
  __stack_pointer = $5 + 16 | 0;
 }
 
 function prepare() {
  var $0 = 0, $1 = 0, $2 = 0, $3 = 0, $4 = 0, $5 = 0, $6 = 0, $7 = 0, $8 = 0, $9 = 0, $10 = 0, $11 = Math_fround(0), $12 = 0;
  $7 = HEAP32[263];
  if ($7 >>> 0 >= 4) {
   $9 = HEAP32[308];
   $8 = HEAP32[287];
   $3 = $8;
   $0 = 4;
   while (1) {
    $6 = $0;
    $10 = $5 << 1;
    $4 = 0;
    $1 = 1;
    while (1) {
     if ($4) {
      $12 = HEAP32[$8 + (($4 | $10) << 2) >> 2];
      $0 = $3;
      $2 = $4;
      while (1) {
       $1 = ($12 | 0) != HEAP32[$0 >> 2] ? $1 : 0;
       $0 = $0 + 4 | 0;
       $2 = $2 - 1 | 0;
       if ($2) {
        continue
       }
       break;
      };
     }
     $4 = $4 + 1 | 0;
     if (($4 | 0) != 8) {
      continue
     }
     break;
    };
    HEAP8[($5 >>> 2 | 0) + $9 | 0] = $1;
    $3 = $3 + 32 | 0;
    $5 = $6;
    $0 = $5 + 4 | 0;
    if ($0 >>> 0 <= $7 >>> 0) {
     continue
    }
    break;
   };
  }
  $6 = HEAP32[264];
  $0 = $6 + 1 | 0;
  $1 = memset(HEAP32[304], 0, ($0 >>> 0 <= 1 ? 1 : $0) << 2);
  $0 = HEAP32[265];
  if ($0) {
   $0 = Math_imul($0, 3);
   $2 = $0 >>> 0 <= 1 ? 1 : $0;
   $4 = $1 + 4 | 0;
   $0 = HEAP32[302];
   while (1) {
    $3 = $4 + (HEAP32[$0 >> 2] << 2) | 0;
    HEAP32[$3 >> 2] = HEAP32[$3 >> 2] + 1;
    $0 = $0 + 4 | 0;
    $2 = $2 - 1 | 0;
    if ($2) {
     continue
    }
    break;
   };
  }
  if ($6) {
   $0 = $1 + 4 | 0;
   $2 = HEAP32[$1 >> 2];
   $1 = $6;
   while (1) {
    $2 = HEAP32[$0 >> 2] + $2 | 0;
    HEAP32[$0 >> 2] = $2;
    $0 = $0 + 4 | 0;
    $1 = $1 - 1 | 0;
    if ($1) {
     continue
    }
    break;
   };
  }
  $3 = 0;
  $6 = al($6 << 2);
  $2 = HEAP32[265];
  if ($2) {
   $5 = HEAP32[304];
   $7 = HEAP32[305];
   $4 = HEAP32[302];
   while (1) {
    $0 = 0;
    while (1) {
     $1 = HEAP32[$0 + $4 >> 2] << 2;
     $9 = HEAP32[$1 + $5 >> 2];
     $8 = $1 + $6 | 0;
     $1 = HEAP32[$8 >> 2];
     HEAP32[$8 >> 2] = $1 + 1;
     HEAP32[($7 + ($9 << 2) | 0) + ($1 << 2) >> 2] = $3;
     $0 = $0 + 4 | 0;
     if (($0 | 0) != 12) {
      continue
     }
     break;
    };
    $4 = $4 + 12 | 0;
    $3 = $3 + 1 | 0;
    if (($2 | 0) != ($3 | 0)) {
     continue
    }
    break;
   };
  }
  $6 = HEAP32[261];
  $0 = $6 + 1 | 0;
  $4 = memset(HEAP32[327], 0, ($0 >>> 0 <= 1 ? 1 : $0) << 2);
  $1 = HEAP32[263];
  if ($1) {
   $3 = $4 + 4 | 0;
   $2 = HEAP32[287];
   $0 = HEAP32[307];
   while (1) {
    if (!HEAPU8[$0 | 0]) {
     $5 = $3 + (HEAP32[$2 >> 2] << 2) | 0;
     HEAP32[$5 >> 2] = HEAP32[$5 >> 2] + 1;
     $5 = $3 + (HEAP32[$2 + 4 >> 2] << 2) | 0;
     HEAP32[$5 >> 2] = HEAP32[$5 >> 2] + 1;
    }
    $2 = $2 + 8 | 0;
    $0 = $0 + 1 | 0;
    $1 = $1 - 1 | 0;
    if ($1) {
     continue
    }
    break;
   };
  }
  if ($6) {
   $0 = $4 + 4 | 0;
   $2 = HEAP32[$4 >> 2];
   $1 = $6;
   while (1) {
    $2 = HEAP32[$0 >> 2] + $2 | 0;
    HEAP32[$0 >> 2] = $2;
    $0 = $0 + 4 | 0;
    $1 = $1 - 1 | 0;
    if ($1) {
     continue
    }
    break;
   };
  }
  $6 = al($6 << 2);
  $1 = HEAP32[263];
  if ($1) {
   $4 = HEAP32[327];
   $3 = HEAP32[326];
   $2 = HEAP32[287];
   $0 = HEAP32[307];
   while (1) {
    if (!HEAPU8[$0 | 0]) {
     $5 = HEAP32[$2 + 4 >> 2];
     $9 = HEAP32[$2 >> 2];
     $7 = $9 << 2;
     $8 = HEAP32[$7 + $4 >> 2];
     $10 = $6 + $7 | 0;
     $7 = HEAP32[$10 >> 2];
     HEAP32[$10 >> 2] = $7 + 1;
     HEAP32[($3 + ($8 << 2) | 0) + ($7 << 2) >> 2] = $5;
     $5 = $5 << 2;
     $7 = HEAP32[$5 + $4 >> 2];
     $8 = $5 + $6 | 0;
     $5 = HEAP32[$8 >> 2];
     HEAP32[$8 >> 2] = $5 + 1;
     HEAP32[($3 + ($7 << 2) | 0) + ($5 << 2) >> 2] = $9;
    }
    $2 = $2 + 8 | 0;
    $0 = $0 + 1 | 0;
    $1 = $1 - 1 | 0;
    if ($1) {
     continue
    }
    break;
   };
  }
  $0 = HEAP32[299];
  $2 = HEAP32[301];
  skin($0, $2);
  $1 = HEAP32[264];
  if ($1) {
   $1 = Math_imul($1, 3);
   $4 = $1 >>> 0 <= 1 ? 1 : $1;
   $1 = HEAP32[300];
   $3 = HEAP32[298];
   while (1) {
    HEAPF32[$3 >> 2] = HEAPF32[$0 >> 2];
    HEAPF32[$1 >> 2] = HEAPF32[$2 >> 2];
    $0 = $0 + 4 | 0;
    $3 = $3 + 4 | 0;
    $2 = $2 + 4 | 0;
    $1 = $1 + 4 | 0;
    $4 = $4 - 1 | 0;
    if ($4) {
     continue
    }
    break;
   };
  }
  $0 = HEAP32[261];
  if ($0) {
   $0 = Math_imul($0, 3);
   $3 = $0 >>> 0 <= 1 ? 1 : $0;
   $0 = HEAP32[293];
   $2 = HEAP32[281];
   $1 = HEAP32[280];
   while (1) {
    $11 = HEAPF32[$1 >> 2];
    HEAPF32[$2 >> 2] = $11;
    HEAPF32[$0 >> 2] = $11;
    $1 = $1 + 4 | 0;
    $2 = $2 + 4 | 0;
    $0 = $0 + 4 | 0;
    $3 = $3 - 1 | 0;
    if ($3) {
     continue
    }
    break;
   };
  }
  normals();
 }
 
 function skin($0, $1) {
  var $2 = 0, $3 = Math_fround(0), $4 = 0, $5 = Math_fround(0), $6 = 0, $7 = Math_fround(0), $8 = Math_fround(0), $9 = 0, $10 = 0, $11 = 0, $12 = 0, $13 = 0, $14 = Math_fround(0), $15 = Math_fround(0), $16 = Math_fround(0), $17 = 0, $18 = 0, $19 = 0;
  $10 = HEAP32[264];
  if ($10) {
   $12 = HEAP32[296];
   $18 = HEAP32[303];
   $6 = HEAP32[295];
   $19 = HEAP32[294];
   while (1) {
    $17 = Math_imul($11, 12);
    $13 = $17 + $19 | 0;
    $9 = 0;
    $2 = $6;
    $5 = Math_fround(0.0);
    $8 = Math_fround(0.0);
    $3 = Math_fround(0.0);
    while (1) {
     $7 = HEAPF32[$2 >> 2];
     if (!($7 <= Math_fround(0.0))) {
      $4 = $18 + Math_imul(HEAPU8[$9 + $12 | 0], 48) | 0;
      $15 = HEAPF32[$13 + 4 >> 2];
      $14 = HEAPF32[$13 >> 2];
      $16 = HEAPF32[$13 + 8 >> 2];
      $3 = Math_fround(Math_fround(Math_fround(Math_fround(Math_fround(Math_fround(HEAPF32[$4 + 36 >> 2] * $15) + Math_fround(HEAPF32[$4 + 32 >> 2] * $14)) + Math_fround(HEAPF32[$4 + 40 >> 2] * $16)) + HEAPF32[$4 + 44 >> 2]) * $7) + $3);
      $8 = Math_fround(Math_fround(Math_fround(Math_fround(Math_fround(Math_fround(HEAPF32[$4 + 20 >> 2] * $15) + Math_fround(HEAPF32[$4 + 16 >> 2] * $14)) + Math_fround(HEAPF32[$4 + 24 >> 2] * $16)) + HEAPF32[$4 + 28 >> 2]) * $7) + $8);
      $5 = Math_fround(Math_fround(Math_fround(Math_fround(Math_fround(Math_fround($15 * HEAPF32[$4 + 4 >> 2]) + Math_fround($14 * HEAPF32[$4 >> 2])) + Math_fround($16 * HEAPF32[$4 + 8 >> 2])) + HEAPF32[$4 + 12 >> 2]) * $7) + $5);
     }
     $2 = $2 + 4 | 0;
     $9 = $9 + 1 | 0;
     if (($9 | 0) != 4) {
      continue
     }
     break;
    };
    $2 = $0 + $17 | 0;
    HEAPF32[$2 >> 2] = $5;
    HEAPF32[$2 + 8 >> 2] = $3;
    HEAPF32[$2 + 4 >> 2] = $8;
    $6 = $6 + 16 | 0;
    $12 = $12 + 4 | 0;
    $11 = $11 + 1 | 0;
    if (($10 | 0) != ($11 | 0)) {
     continue
    }
    break;
   };
   $2 = Math_imul($10, 3);
   memset($1, 0, ($2 >>> 0 <= 1 ? 1 : $2) << 2);
  }
  $4 = 0;
  $12 = HEAP32[265];
  if ($12) {
   $13 = HEAP32[302];
   $9 = $13;
   while (1) {
    $2 = $13 + Math_imul($4, 12) | 0;
    $6 = Math_imul(HEAP32[$2 + 8 >> 2], 12) + $0 | 0;
    $11 = Math_imul(HEAP32[$2 >> 2], 12) + $0 | 0;
    $5 = HEAPF32[$11 + 4 >> 2];
    $8 = Math_fround(HEAPF32[$6 + 4 >> 2] - $5);
    $2 = Math_imul(HEAP32[$2 + 4 >> 2], 12) + $0 | 0;
    $3 = HEAPF32[$11 >> 2];
    $7 = Math_fround(HEAPF32[$2 >> 2] - $3);
    $3 = Math_fround(HEAPF32[$6 >> 2] - $3);
    $5 = Math_fround(HEAPF32[$2 + 4 >> 2] - $5);
    $15 = Math_fround(Math_fround($8 * $7) - Math_fround($3 * $5));
    $16 = $3;
    $3 = HEAPF32[$11 + 8 >> 2];
    $14 = Math_fround(HEAPF32[$2 + 8 >> 2] - $3);
    $3 = Math_fround(HEAPF32[$6 + 8 >> 2] - $3);
    $7 = Math_fround(Math_fround($16 * $14) - Math_fround($3 * $7));
    $5 = Math_fround(Math_fround($3 * $5) - Math_fround($8 * $14));
    $2 = 0;
    while (1) {
     $6 = Math_imul(HEAP32[$2 + $9 >> 2], 12) + $1 | 0;
     HEAPF32[$6 >> 2] = $5 + HEAPF32[$6 >> 2];
     HEAPF32[$6 + 4 >> 2] = $7 + HEAPF32[$6 + 4 >> 2];
     HEAPF32[$6 + 8 >> 2] = $15 + HEAPF32[$6 + 8 >> 2];
     $2 = $2 + 4 | 0;
     if (($2 | 0) != 12) {
      continue
     }
     break;
    };
    $9 = $9 + 12 | 0;
    $4 = $4 + 1 | 0;
    if (($12 | 0) != ($4 | 0)) {
     continue
    }
    break;
   };
  }
  if ($10) {
   while (1) {
    $8 = HEAPF32[$1 >> 2];
    $0 = $1 + 4 | 0;
    $3 = HEAPF32[$0 >> 2];
    $2 = $1 + 8 | 0;
    $7 = HEAPF32[$2 >> 2];
    $5 = Math_fround(Math_fround(1.0) / Math_fround(Math_sqrt(Math_fround(Math_fround(Math_fround(Math_fround($8 * $8) + Math_fround(9.999999682655225e-21)) + Math_fround($3 * $3)) + Math_fround($7 * $7)))));
    HEAPF32[$2 >> 2] = $5 * $7;
    HEAPF32[$0 >> 2] = $5 * $3;
    HEAPF32[$1 >> 2] = $5 * $8;
    $1 = $1 + 12 | 0;
    $10 = $10 - 1 | 0;
    if ($10) {
     continue
    }
    break;
   }
  }
 }
 
 function hems() {
  var $0 = 0, $1 = 0, $2 = 0, $3 = 0, $4 = 0, $5 = 0, $6 = 0, $7 = 0, $8 = 0, $9 = 0, $10 = 0, $11 = 0, $12 = 0, $13 = 0, $14 = 0, $15 = 0, $16 = Math_fround(0), $17 = 0, $18 = 0, $19 = 0, $20 = 0, $21 = Math_fround(0), $22 = Math_fround(0), $23 = 0, wasm2js_i32$0 = 0, wasm2js_i32$1 = 0;
  $2 = HEAP32[844];
  $0 = HEAP32[261];
  if (($2 | 0) != ($0 | 0)) {
   HEAP32[844] = $0;
   (wasm2js_i32$0 = 3380, wasm2js_i32$1 = al($0 << 2)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   (wasm2js_i32$0 = 3384, wasm2js_i32$1 = al(HEAP32[261] << 2)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   $0 = HEAP32[261];
   (wasm2js_i32$0 = 3388, wasm2js_i32$1 = al($0)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   (wasm2js_i32$0 = 3392, wasm2js_i32$1 = al(Math_imul($0, 12))), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   (wasm2js_i32$0 = 3396, wasm2js_i32$1 = al(HEAP32[261] << 2)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   (wasm2js_i32$0 = 3400, wasm2js_i32$1 = al(HEAP32[261] << 2)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   (wasm2js_i32$0 = 3404, wasm2js_i32$1 = al(HEAP32[261] << 2)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   $2 = HEAP32[261];
   (wasm2js_i32$0 = 3408, wasm2js_i32$1 = al($2)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  }
  if ($2) {
   $0 = HEAP32[849];
   $1 = HEAP32[847];
   $3 = HEAP32[845];
   $4 = HEAP32[846];
   $5 = $2;
   while (1) {
    HEAP32[$4 >> 2] = -1;
    HEAP32[$3 >> 2] = -1;
    HEAP8[$1 | 0] = 9;
    HEAP32[$0 >> 2] = 0;
    $4 = $4 + 4 | 0;
    $3 = $3 + 4 | 0;
    $1 = $1 + 1 | 0;
    $0 = $0 + 4 | 0;
    $5 = $5 - 1 | 0;
    if ($5) {
     continue
    }
    break;
   };
   $0 = Math_imul($2, 3);
   $3 = $0 >>> 0 <= 1 ? 1 : $0;
   $0 = HEAP32[848];
   $1 = HEAP32[284];
   while (1) {
    HEAPF32[$0 >> 2] = HEAPF32[$1 >> 2];
    $1 = $1 + 4 | 0;
    $0 = $0 + 4 | 0;
    $3 = $3 - 1 | 0;
    if ($3) {
     continue
    }
    break;
   };
  }
  $9 = al(($2 << 2) + 4 | 0);
  $13 = al(Math_imul(HEAP32[262], 12));
  $8 = al(HEAP32[261] << 2);
  $5 = HEAP32[262];
  if ($5) {
   $3 = $9 + 4 | 0;
   $0 = Math_imul($5, 3);
   $1 = $0 >>> 0 <= 1 ? 1 : $0;
   $0 = HEAP32[288];
   while (1) {
    $2 = $3 + (HEAP32[$0 >> 2] << 2) | 0;
    HEAP32[$2 >> 2] = HEAP32[$2 >> 2] + 1;
    $0 = $0 + 4 | 0;
    $1 = $1 - 1 | 0;
    if ($1) {
     continue
    }
    break;
   };
  }
  $10 = HEAP32[261];
  if ($10) {
   $0 = $9 + 4 | 0;
   $1 = HEAP32[$9 >> 2];
   $3 = $10;
   while (1) {
    $1 = HEAP32[$0 >> 2] + $1 | 0;
    HEAP32[$0 >> 2] = $1;
    $0 = $0 + 4 | 0;
    $3 = $3 - 1 | 0;
    if ($3) {
     continue
    }
    break;
   };
  }
  if ($5) {
   $4 = HEAP32[288];
   $2 = $4;
   $3 = 0;
   while (1) {
    $7 = $4 + Math_imul($3, 12) | 0;
    $0 = -3;
    $1 = $2;
    while (1) {
     $6 = $0 + 4 | 0;
     $0 = $0 + 1 | 0;
     $11 = HEAP32[$7 + (($0 ? $6 : 0) << 2) >> 2];
     $6 = HEAP32[$1 >> 2] << 2;
     $14 = HEAP32[$6 + $9 >> 2];
     $12 = $6 + $8 | 0;
     $6 = HEAP32[$12 >> 2];
     HEAP32[$12 >> 2] = $6 + 1;
     HEAP32[($13 + ($14 << 2) | 0) + ($6 << 2) >> 2] = $11;
     $1 = $1 + 4 | 0;
     if ($0) {
      continue
     }
     break;
    };
    $2 = $2 + 12 | 0;
    $3 = $3 + 1 | 0;
    if (($5 | 0) != ($3 | 0)) {
     continue
    }
    break;
   };
  }
  $11 = HEAP32[847];
  if ($10) {
   $2 = HEAP32[$9 >> 2];
   $7 = HEAP32[845];
   $14 = HEAP32[846];
   $8 = 0;
   while (1) {
    $5 = $2;
    $6 = $8;
    $8 = $6 + 1 | 0;
    $12 = $9 + ($8 << 2) | 0;
    $2 = HEAP32[$12 >> 2];
    if ($2 >>> 0 > $5 >>> 0) {
     $17 = $6 + $11 | 0;
     $18 = $14 + ($6 << 2) | 0;
     while (1) {
      $4 = HEAP32[$13 + ($5 << 2) >> 2];
      $15 = $4 << 2;
      $0 = $15 + $9 | 0;
      $3 = HEAP32[$0 + 4 >> 2];
      $0 = HEAP32[$0 >> 2];
      block8 : {
       if ($3 >>> 0 > $0 >>> 0) {
        $3 = $3 - $0 | 0;
        $0 = $13 + ($0 << 2) | 0;
        $1 = 0;
        while (1) {
         $1 = ($6 | 0) == HEAP32[$0 >> 2] | $1;
         $0 = $0 + 4 | 0;
         $3 = $3 - 1 | 0;
         if ($3) {
          continue
         }
         break;
        };
        if ($1) {
         break block8
        }
       }
       HEAP32[$18 >> 2] = $4;
       HEAP32[$7 + $15 >> 2] = $6;
       HEAP8[$4 + $11 | 0] = 0;
       HEAP8[$17 | 0] = 0;
       $2 = HEAP32[$12 >> 2];
      }
      $5 = $5 + 1 | 0;
      if ($5 >>> 0 < $2 >>> 0) {
       continue
      }
      break;
     };
    }
    if (($8 | 0) != ($10 | 0)) {
     continue
    }
    break;
   };
  }
  $14 = HEAP32[326];
  $12 = HEAP32[327];
  $7 = 1;
  while (1) {
   if ($10) {
    $3 = $7 - 1 | 0;
    $4 = 0;
    while (1) {
     $2 = $4 + $11 | 0;
     block10 : {
      if (HEAPU8[$2 | 0] != 9) {
       break block10
      }
      $0 = $12 + ($4 << 2) | 0;
      $1 = HEAP32[$0 + 4 >> 2];
      $0 = HEAP32[$0 >> 2];
      if ($1 >>> 0 <= $0 >>> 0) {
       break block10
      }
      $1 = $1 - $0 | 0;
      $0 = $14 + ($0 << 2) | 0;
      while (1) {
       if (HEAPU8[$11 + HEAP32[$0 >> 2] | 0] != ($3 | 0)) {
        $0 = $0 + 4 | 0;
        $1 = $1 - 1 | 0;
        if ($1) {
         continue
        }
        break block10;
       }
       break;
      };
      HEAP8[$2 | 0] = $7;
     }
     $4 = $4 + 1 | 0;
     if (($10 | 0) != ($4 | 0)) {
      continue
     }
     break;
    };
   }
   $7 = $7 + 1 | 0;
   if (($7 | 0) != 9) {
    continue
   }
   break;
  };
  HEAP32[853] = 0;
  $17 = HEAP32[851];
  $9 = HEAP32[293];
  $18 = HEAP32[850];
  $15 = HEAP32[306];
  $0 = 5;
  $1 = 0;
  while (1) {
   $6 = $0;
   if ($10) {
    $2 = 0;
    $3 = $9;
    $5 = $1;
    while (1) {
     block13 : {
      if (!HEAPU8[$2 + $15 | 0] | ($6 | 0) != HEAPU8[$2 + $11 | 0]) {
       break block13
      }
      $0 = $2 << 2;
      $19 = $0 + $18 | 0;
      HEAP32[$19 >> 2] = -1;
      $0 = $0 + $12 | 0;
      $4 = HEAP32[$0 >> 2];
      $20 = $0 + 4 | 0;
      $7 = HEAP32[$20 >> 2];
      if ($4 >>> 0 >= $7 >>> 0) {
       break block13
      }
      $21 = Math_fround(9.0);
      $13 = -1;
      while (1) {
       $8 = HEAP32[$14 + ($4 << 2) >> 2];
       block14 : {
        if ($6 >>> 0 >= HEAPU8[$8 + $11 | 0]) {
         break block14
        }
        $23 = $9 + Math_imul($8, 12) | 0;
        $16 = Math_fround(0.0);
        $0 = 0;
        while (1) {
         $22 = Math_fround(HEAPF32[$0 + $3 >> 2] - HEAPF32[$0 + $23 >> 2]);
         $16 = Math_fround(Math_fround($22 * $22) + $16);
         $0 = $0 + 4 | 0;
         if (($0 | 0) != 12) {
          continue
         }
         break;
        };
        if (!($16 < $21)) {
         break block14
        }
        HEAP32[$19 >> 2] = $8;
        $7 = HEAP32[$20 >> 2];
        $13 = $8;
        $21 = $16;
       }
       $4 = $4 + 1 | 0;
       if ($7 >>> 0 > $4 >>> 0) {
        continue
       }
       break;
      };
      if (($13 | 0) == -1) {
       break block13
      }
      $1 = $5 + 1 | 0;
      HEAP32[853] = $1;
      HEAP32[($5 << 2) + $17 >> 2] = $2;
      $5 = $1;
     }
     $3 = $3 + 12 | 0;
     $2 = $2 + 1 | 0;
     if (($2 | 0) != ($10 | 0)) {
      continue
     }
     break;
    };
   }
   $0 = $6 - 1 | 0;
   if ($6) {
    continue
   }
   break;
  };
 }
 
 function rings() {
  return HEAP32[847];
 }
 
 function hemOf($0) {
  $0 = $0 | 0;
  return HEAP32[($0 ? 3384 : 3380) >> 2];
 }
 
 function step($0, $1, $2) {
  $0 = Math_fround($0);
  $1 = $1 | 0;
  $2 = $2 | 0;
  var $3 = 0, $4 = 0, $5 = 0, $6 = Math_fround(0), $7 = Math_fround(0), $8 = 0, $9 = 0, $10 = 0, $11 = 0, $12 = Math_fround(0), $13 = 0, $14 = 0, $15 = 0, $16 = Math_fround(0), $17 = 0, $18 = Math_fround(0), $19 = 0, $20 = 0, $21 = 0, $22 = 0, $23 = 0, $24 = 0, $25 = 0, $26 = 0, $27 = 0, $28 = Math_fround(0), $29 = 0, $30 = 0, $31 = Math_fround(0), $32 = 0, $33 = 0, $34 = Math_fround(0), $35 = Math_fround(0), $36 = 0, $37 = 0, $38 = Math_fround(0), $39 = Math_fround(0), $40 = 0, $41 = Math_fround(0), $42 = 0, $43 = 0, $44 = 0, $45 = Math_fround(0), $46 = 0, $47 = 0, $48 = 0, $49 = 0, $50 = 0, $51 = 0, $52 = 0, $53 = 0, $54 = Math_fround(0), $55 = Math_fround(0), $56 = Math_fround(0), $57 = 0, $58 = 0, $59 = 0, $60 = 0, $61 = 0, $62 = Math_fround(0), $63 = Math_fround(0), $64 = Math_fround(0), $65 = 0, $66 = Math_fround(0), $67 = Math_fround(0), $68 = Math_fround(0), $69 = Math_fround(0), $70 = Math_fround(0), $71 = Math_fround(0), $72 = 0, $73 = Math_fround(0), $74 = 0, $75 = 0, $76 = 0, $77 = 0, $78 = 0, wasm2js_i32$0 = 0, wasm2js_i32$1 = 0;
  $10 = __stack_pointer - 80 | 0;
  __stack_pointer = $10;
  $5 = HEAP32[298];
  HEAP32[298] = HEAP32[299];
  HEAP32[299] = $5;
  $4 = HEAP32[300];
  HEAP32[300] = HEAP32[301];
  HEAP32[301] = $4;
  skin($5, $4);
  $6 = HEAPF32[329];
  $7 = HEAPF32[339];
  $4 = HEAP32[883];
  $5 = HEAP32[264];
  if (($4 | 0) != ($5 | 0)) {
   HEAP32[883] = $5;
   (wasm2js_i32$0 = 3536, wasm2js_i32$1 = al($5 << 2)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   $4 = HEAP32[264];
  }
  if ($4) {
   memset(HEAP32[884], 0, $4 << 2)
  }
  HEAP8[3540] = 0;
  $20 = HEAP32[267];
  block2 : {
   if (!$20) {
    break block2
   }
   $11 = HEAP32[306];
   if (!HEAPU8[($11 + HEAP32[261] | 0) - 1 | 0]) {
    break block2
   }
   $17 = HEAP32[884];
   $15 = HEAP32[312];
   $14 = HEAP32[302];
   $8 = HEAP32[314];
   $19 = HEAP32[311];
   $9 = HEAP32[310];
   while (1) {
    $4 = $3 << 2;
    if (!(HEAPU8[HEAP32[$4 + $9 >> 2] + $11 | 0] | HEAPF32[$4 + $19 >> 2] <= Math_fround(.001500000013038516))) {
     $40 = Math_imul(HEAP32[$4 + $15 >> 2], 12) + $14 | 0;
     $12 = Math_fround(Math_min(Math_fround(HEAPF32[Math_imul($3, 24) + $8 >> 2] + Math_fround(.003000000026077032)), Math_fround(.017999999225139618)));
     $4 = 0;
     while (1) {
      $5 = (HEAP32[$4 + $40 >> 2] << 2) + $17 | 0;
      if (!(HEAPF32[$5 >> 2] >= $12)) {
       HEAPF32[$5 >> 2] = $12
      }
      $4 = $4 + 4 | 0;
      if (($4 | 0) != 12) {
       continue
      }
      break;
     };
     HEAP8[3540] = 1;
    }
    $3 = $3 + 1 | 0;
    if (($3 | 0) != ($20 | 0)) {
     continue
    }
    break;
   };
  }
  normals();
  knots();
  HEAPF32[$10 + 68 >> 2] = HEAPF32[854];
  $4 = HEAP32[856];
  HEAP32[$10 + 72 >> 2] = HEAP32[855];
  HEAP32[$10 + 76 >> 2] = $4;
  if (!HEAP32[268]) {
   HEAPF32[$10 + 68 >> 2] = HEAPF32[744];
   $4 = HEAP32[746];
   HEAP32[$10 + 72 >> 2] = HEAP32[745];
   HEAP32[$10 + 76 >> 2] = $4;
  }
  if ($1) {
   $41 = $6;
   $6 = Math_fround(Math_imul($1, $2) >>> 0);
   $38 = Math_fround($0 / $6);
   $66 = Math_fround(Math_fround(1.0) - Math_fround(Math_min(Math_fround($41 * $38), Math_fround(.5))));
   $67 = Math_fround(Math_fround(1.0) / $38);
   $68 = Math_fround(Math_fround(1.0) / $6);
   $69 = Math_fround($38 * Math_fround(.699999988079071));
   $54 = Math_fround(Math_fround(1.0) / Math_fround($2 >>> 0));
   $6 = Math_fround($1 >>> 0);
   $62 = Math_fround(Math_fround(1.0) / $6);
   $70 = Math_fround($0 / $6);
   $63 = Math_fround(Math_fround(1.0) / Math_fround($38 * $38));
   $71 = Math_fround($63 * Math_fround(1.9999999949504854e-06));
   $55 = Math_fround($7 * $38);
   $64 = Math_fround(-$55);
   $72 = $2 >>> 0 < 3;
   $3 = 0;
   while (1) {
    $56 = Math_fround(Math_fround($3 >>> 0) * $62);
    $40 = $3 + 1 | 0;
    $12 = Math_fround(Math_fround($40 >>> 0) * $62);
    contacts($56, $12, !$3);
    $3 = 0;
    $0 = HEAPF32[341];
    if (!(HEAP32[268] | $0 <= Math_fround(0.0) | HEAPF32[275] > Math_fround(0.0))) {
     $8 = HEAP32[900];
     if ($8) {
      $15 = HEAP32[887];
      $14 = HEAP32[323];
      $4 = $14;
      while (1) {
       $19 = HEAP32[$4 >> 2];
       block21 : {
        if (HEAPF32[$15 + ($19 << 2) >> 2] > Math_fround(0.0)) {
         break block21
        }
        $9 = HEAP32[$4 + 4 >> 2];
        if (HEAPF32[$15 + ($9 << 2) >> 2] > Math_fround(0.0)) {
         break block21
        }
        $5 = ($3 << 3) + $14 | 0;
        HEAP32[$5 >> 2] = $19;
        HEAP32[$5 + 4 >> 2] = $9;
        $3 = $3 + 1 | 0;
       }
       $4 = $4 + 8 | 0;
       $8 = $8 - 1 | 0;
       if ($8) {
        continue
       }
       break;
      };
     }
     HEAP32[900] = $3;
     $3 = HEAP32[261];
     if ($3) {
      $8 = HEAP32[898];
      $4 = HEAP32[857];
      while (1) {
       if (HEAPU8[$4 | 0] >= 7) {
        HEAP8[$8 | 0] = 0;
        HEAP8[$8 + 1 | 0] = 0;
       }
       $8 = $8 + 2 | 0;
       $4 = $4 + 1 | 0;
       $3 = $3 - 1 | 0;
       if ($3) {
        continue
       }
       break;
      };
      $0 = HEAPF32[341];
     }
     $36 = 0;
     $23 = HEAP32[261];
     if ($23) {
      $25 = __stack_pointer - 16 | 0;
      $44 = HEAP32[281];
      $20 = HEAP32[887];
      $32 = HEAP32[890];
      $11 = HEAP32[303];
      $4 = HEAP32[889];
      $17 = HEAP32[293];
      $24 = HEAP32[852];
      $15 = HEAP32[306];
      $14 = HEAP32[283];
      $3 = HEAP32[280];
      $30 = $3;
      while (1) {
       $8 = $36 << 2;
       block1 : {
        if (!HEAPU8[$15 + $36 | 0] | HEAPF32[$8 + $14 >> 2] <= Math_fround(0.0) | (HEAPU8[$24 + $36 | 0] ? $24 : 0)) {
         break block1
        }
        $5 = Math_imul($36, 12);
        $19 = $5 + $3 | 0;
        $26 = $5 + $17 | 0;
        $28 = Math_fround(0.0);
        $42 = 0;
        while (1) {
         $9 = ($42 << 4) + $11 | 0;
         $5 = $4;
         $29 = 0;
         $7 = Math_fround(0.0);
         while (1) {
          $6 = HEAPF32[$5 >> 2];
          if (!($6 <= Math_fround(0.0))) {
           $21 = Math_imul(HEAPU8[$29 + $32 | 0], 48) + $9 | 0;
           $7 = Math_fround(Math_fround(Math_fround(Math_fround(Math_fround(Math_fround(HEAPF32[$26 + 4 >> 2] * HEAPF32[$21 + 4 >> 2]) + Math_fround(HEAPF32[$26 >> 2] * HEAPF32[$21 >> 2])) + Math_fround(HEAPF32[$26 + 8 >> 2] * HEAPF32[$21 + 8 >> 2])) + HEAPF32[$21 + 12 >> 2]) * $6) + $7);
          }
          $5 = $5 + 4 | 0;
          $29 = $29 + 1 | 0;
          if (($29 | 0) != 6) {
           continue
          }
          break;
         };
         $5 = $42 << 2;
         $6 = Math_fround($7 - HEAPF32[$5 + $19 >> 2]);
         HEAPF32[$5 + ($25 + 4 | 0) >> 2] = $6;
         $28 = Math_fround(Math_fround($6 * $6) + $28);
         $42 = $42 + 1 | 0;
         if (($42 | 0) != 3) {
          continue
         }
         break;
        };
        $16 = Math_fround(HEAPF32[$8 + $20 >> 2] * $0);
        $7 = Math_fround(Math_fround(Math_sqrt($28)) + Math_fround(9.999999717180685e-10));
        $6 = HEAPF32[344];
        if ($7 > $6) {
         $16 = Math_fround(Math_max(Math_fround(Math_fround(Math_fround($7 - $6) * Math_fround(.30000001192092896)) / $7), $16))
        }
        if ($16 <= Math_fround(0.0)) {
         break block1
        }
        $7 = Math_fround($16 * $7) > Math_fround(.014999999664723873) ? Math_fround(Math_fround(.014999999664723873) / $7) : $16;
        $5 = 0;
        while (1) {
         $9 = $5 + $30 | 0;
         $6 = Math_fround(HEAPF32[($25 + 4 | 0) + $5 >> 2] * $7);
         HEAPF32[$9 >> 2] = HEAPF32[$9 >> 2] + $6;
         $9 = $5 + $44 | 0;
         HEAPF32[$9 >> 2] = HEAPF32[$9 >> 2] + $6;
         $5 = $5 + 4 | 0;
         if (($5 | 0) != 12) {
          continue
         }
         break;
        };
       }
       $30 = $30 + 12 | 0;
       $44 = $44 + 12 | 0;
       $4 = $4 + 24 | 0;
       $32 = $32 + 6 | 0;
       $36 = $36 + 1 | 0;
       if (($36 | 0) != ($23 | 0)) {
        continue
       }
       break;
      };
     }
     unroll();
    }
    if ($2) {
     $73 = Math_fround($12 - $56);
     $19 = 0;
     $33 = HEAP32[261];
     while (1) {
      $5 = $19;
      $19 = $5 + 1 | 0;
      $45 = Math_fround(Math_fround($19 >>> 0) * $54);
      $41 = Math_fround($45 * $73);
      if ($33) {
       $34 = Math_fround($69 * HEAPF32[331]);
       $35 = HEAPF32[334];
       $39 = HEAPF32[333];
       $18 = HEAPF32[332];
       $23 = 0;
       $31 = Math_fround($38 * HEAPF32[328]);
       $17 = HEAP32[292];
       $20 = HEAP32[284];
       $11 = HEAP32[282];
       $25 = HEAP32[281];
       $24 = HEAP32[280];
       $15 = HEAP32[283];
       $8 = 0;
       while (1) {
        $4 = $23 << 2;
        $0 = HEAPF32[$4 + $15 >> 2];
        block5 : {
         if (!($0 > Math_fround(0.0))) {
          $9 = $8 << 2;
          HEAPF32[$9 + $25 >> 2] = HEAPF32[$9 + $24 >> 2];
          $4 = $9 + 4 | 0;
          HEAPF32[$4 + $25 >> 2] = HEAPF32[$4 + $24 >> 2];
          $4 = $9 + 8 | 0;
          HEAPF32[$4 + $25 >> 2] = HEAPF32[$4 + $24 >> 2];
          $9 = $8 + 3 | 0;
          break block5;
         }
         $21 = $8 << 2;
         $13 = $21 + $11 | 0;
         $0 = Math_fround(Math_fround($34 * $0) * HEAPF32[$4 + $17 >> 2]);
         $4 = $21 + 4 | 0;
         $14 = $4 + $20 | 0;
         $3 = $4 + $11 | 0;
         $16 = HEAPF32[$3 >> 2];
         $28 = HEAPF32[$20 + $21 >> 2];
         $12 = HEAPF32[$13 >> 2];
         $4 = $21 + 8 | 0;
         $9 = $4 + $20 | 0;
         $4 = $4 + $11 | 0;
         $7 = HEAPF32[$4 >> 2];
         $6 = Math_fround(Math_fround(Math_fround(HEAPF32[$14 >> 2] * Math_fround($39 - $16)) + Math_fround($28 * Math_fround($18 - $12))) + Math_fround(HEAPF32[$9 >> 2] * Math_fround($35 - $7)));
         $0 = Math_fround($0 * Math_fround(Math_fround(Math_abs($6)) + Math_fround(.25)));
         $0 = Math_fround(($0 > Math_fround(.5) ? Math_fround(.5) : $0) * $6);
         HEAPF32[$13 >> 2] = Math_fround($0 * $28) + $12;
         HEAPF32[$3 >> 2] = Math_fround($16 - $31) + Math_fround($0 * HEAPF32[$14 >> 2]);
         HEAPF32[$4 >> 2] = $7 + Math_fround($0 * HEAPF32[$9 >> 2]);
         $9 = $8 + 3 | 0;
         if ($8 >>> 0 <= 4294967292) {
          $3 = $21 + $24 | 0;
          $4 = $21 + $25 | 0;
          while (1) {
           $0 = HEAPF32[$3 >> 2];
           HEAPF32[$4 >> 2] = $0;
           $6 = $0;
           $0 = Math_fround(HEAPF32[$13 >> 2] * $38);
           HEAPF32[$3 >> 2] = $6 + ($0 > $55 ? $55 : $0 < $64 ? $64 : $0);
           $3 = $3 + 4 | 0;
           $4 = $4 + 4 | 0;
           $13 = $13 + 4 | 0;
           $8 = $8 + 1 | 0;
           if ($9 >>> 0 > $8 >>> 0) {
            continue
           }
           break;
          };
         }
        }
        $8 = $9;
        $23 = $23 + 1 | 0;
        if (($23 | 0) != ($33 | 0)) {
         continue
        }
        break;
       };
      }
      $27 = HEAP32[263];
      if ($27) {
       $26 = HEAP32[280];
       $29 = $26 + 8 | 0;
       $21 = $26 + 4 | 0;
       $13 = HEAP32[307];
       $4 = HEAP32[286];
       $25 = HEAP32[283];
       $8 = HEAP32[285];
       $3 = HEAP32[287];
       while (1) {
        $17 = Math_imul(HEAP32[$3 + 4 >> 2], 3);
        $11 = $17 << 2;
        $24 = $11 + $26 | 0;
        $15 = Math_imul(HEAP32[$3 >> 2], 3);
        $23 = $15 << 2;
        $9 = $23 + $26 | 0;
        $31 = HEAPF32[$9 >> 2];
        $34 = Math_fround(HEAPF32[$24 >> 2] - $31);
        $30 = $9;
        $20 = $11 + $21 | 0;
        $14 = $21 + $23 | 0;
        $16 = HEAPF32[$14 >> 2];
        $35 = Math_fround(HEAPF32[$20 >> 2] - $16);
        $11 = $11 + $29 | 0;
        $9 = $23 + $29 | 0;
        $28 = HEAPF32[$9 >> 2];
        $39 = Math_fround(HEAPF32[$11 >> 2] - $28);
        $12 = Math_fround(Math_sqrt(Math_fround(Math_fround(Math_fround(Math_fround($34 * $34) + Math_fround(9.9999998245167e-15)) + Math_fround($35 * $35)) + Math_fround($39 * $39))));
        $0 = Math_fround($12 - HEAPF32[$8 >> 2]);
        $7 = HEAPF32[$25 + (($15 >>> 0) / 3 << 2) >> 2];
        $6 = HEAPF32[$25 + (($17 >>> 0) / 3 << 2) >> 2];
        $18 = Math_fround(HEAPF32[$4 >> 2] * $63);
        $0 = Math_fround($0 / Math_fround(Math_fround(Math_fround(Math_fround($7 + Math_fround(9.999999717180685e-10)) + $6) + ($0 < Math_fround(0.0) ? (HEAPU8[$13 | 0] ? $18 : Math_fround(Math_fround($18 * Math_fround(4.0)) + $71)) : $18)) * $12));
        $7 = Math_fround($0 * $7);
        HEAPF32[$30 >> 2] = Math_fround($7 * $34) + $31;
        HEAPF32[$14 >> 2] = $16 + Math_fround($7 * $35);
        HEAPF32[$9 >> 2] = $28 + Math_fround($7 * $39);
        $0 = Math_fround($0 * $6);
        HEAPF32[$24 >> 2] = HEAPF32[$24 >> 2] - Math_fround($0 * $34);
        HEAPF32[$11 >> 2] = HEAPF32[$11 >> 2] - Math_fround($0 * $39);
        HEAPF32[$20 >> 2] = HEAPF32[$20 >> 2] - Math_fround($0 * $35);
        $3 = $3 + 8 | 0;
        $8 = $8 + 4 | 0;
        $4 = $4 + 4 | 0;
        $13 = $13 + 1 | 0;
        $27 = $27 - 1 | 0;
        if ($27) {
         continue
        }
        break;
       };
      }
      $34 = Math_fround($41 + $56);
      pins($34);
      $15 = HEAP32[268];
      if ($15) {
       $4 = 0;
       $14 = HEAP32[280];
       $8 = 1824;
       while (1) {
        $9 = $4 << 2;
        $17 = $14 + Math_imul(HEAP32[$9 + 1440 >> 2], 12) | 0;
        $0 = Math_fround(0.0);
        $3 = 0;
        while (1) {
         $6 = HEAPF32[($10 + 68 | 0) + $3 >> 2];
         $6 = Math_fround(Math_fround(Math_fround(HEAPF32[$3 + $8 >> 2] + $6) + Math_fround(Math_fround(HEAPF32[$3 + 2976 >> 2] - $6) * $34)) - HEAPF32[$3 + $17 >> 2]);
         HEAPF32[($10 + 32 | 0) + $3 >> 2] = $6;
         $0 = Math_fround(Math_fround($6 * $6) + $0);
         $3 = $3 + 4 | 0;
         if (($3 | 0) != 12) {
          continue
         }
         break;
        };
        $3 = 0;
        $6 = Math_fround(Math_sqrt($0));
        $0 = Math_fround(HEAPF32[$9 + 2992 >> 2] * HEAPF32[340]);
        $0 = Math_fround($0 * $6) > Math_fround(.006000000052154064) ? Math_fround(Math_fround(.006000000052154064) / $6) : $0;
        while (1) {
         $9 = $3 + $17 | 0;
         HEAPF32[$9 >> 2] = HEAPF32[$9 >> 2] + Math_fround(HEAPF32[($10 + 32 | 0) + $3 >> 2] * $0);
         $3 = $3 + 4 | 0;
         if (($3 | 0) != 12) {
          continue
         }
         break;
        };
        $8 = $8 + 12 | 0;
        $4 = $4 + 1 | 0;
        if (($15 | 0) != ($4 | 0)) {
         continue
        }
        break;
       };
      }
      if ($5 & 1 | $72) {
       $37 = HEAP32[900];
       if ($37) {
        $32 = HEAP32[281];
        $17 = HEAP32[283];
        $35 = HEAPF32[335];
        $39 = Math_fround($35 * $35);
        $30 = HEAP32[280];
        $8 = HEAP32[323];
        while (1) {
         $25 = Math_imul(HEAP32[$8 + 4 >> 2], 3);
         $15 = $25 + 1 << 2;
         $26 = $15 + $30 | 0;
         $24 = Math_imul(HEAP32[$8 >> 2], 3);
         $14 = $24 + 1 << 2;
         $23 = $14 + $30 | 0;
         $0 = HEAPF32[$23 >> 2];
         $18 = Math_fround(HEAPF32[$26 >> 2] - $0);
         $3 = $25 << 2;
         $29 = $3 + $30 | 0;
         $9 = $24 << 2;
         $20 = $9 + $30 | 0;
         $28 = HEAPF32[$20 >> 2];
         $31 = Math_fround(HEAPF32[$29 >> 2] - $28);
         $5 = $25 + 2 << 2;
         $21 = $5 + $30 | 0;
         $4 = $24 + 2 << 2;
         $11 = $4 + $30 | 0;
         $12 = HEAPF32[$11 >> 2];
         $16 = Math_fround(HEAPF32[$21 >> 2] - $12);
         $6 = Math_fround(Math_fround(Math_fround($18 * $18) + Math_fround($31 * $31)) + Math_fround($16 * $16));
         if (!($6 >= $39 | $6 < Math_fround(9.999999960041972e-13))) {
          $41 = $0;
          $0 = Math_fround(Math_sqrt($6));
          $7 = HEAPF32[(($24 >>> 0) / 3 << 2) + $17 >> 2];
          $6 = HEAPF32[(($25 >>> 0) / 3 << 2) + $17 >> 2];
          $0 = Math_fround(Math_fround(Math_fround($35 - $0) * Math_fround(.5)) / Math_fround(Math_fround(Math_fround($7 + Math_fround(9.999999717180685e-10)) + $6) * $0));
          $7 = Math_fround($0 * $7);
          HEAPF32[$23 >> 2] = $41 - Math_fround($7 * $18);
          HEAPF32[$20 >> 2] = $28 - Math_fround($7 * $31);
          HEAPF32[$11 >> 2] = $12 - Math_fround($7 * $16);
          $6 = Math_fround($0 * $6);
          $0 = Math_fround(Math_fround($6 * $31) + HEAPF32[$29 >> 2]);
          HEAPF32[$29 >> 2] = $0;
          $18 = Math_fround(HEAPF32[$26 >> 2] + Math_fround($6 * $18));
          HEAPF32[$26 >> 2] = $18;
          $31 = Math_fround(HEAPF32[$21 >> 2] + Math_fround($6 * $16));
          HEAPF32[$21 >> 2] = $31;
          $16 = HEAPF32[$4 + $32 >> 2];
          $28 = HEAPF32[$5 + $32 >> 2];
          $7 = HEAPF32[$14 + $32 >> 2];
          $6 = HEAPF32[$15 + $32 >> 2];
          $41 = $0;
          $0 = HEAPF32[$20 >> 2];
          $12 = Math_fround(Math_fround(Math_fround($41 - Math_fround(HEAPF32[$3 + $32 >> 2] + $0)) + HEAPF32[$9 + $32 >> 2]) * Math_fround(.11999999731779099));
          HEAPF32[$20 >> 2] = $12 + $0;
          $0 = HEAPF32[$23 >> 2];
          $7 = Math_fround(Math_fround($7 + Math_fround($18 - Math_fround($6 + $0))) * Math_fround(.11999999731779099));
          HEAPF32[$23 >> 2] = $7 + $0;
          $6 = HEAPF32[$11 >> 2];
          $0 = Math_fround(Math_fround($16 + Math_fround($31 - Math_fround($28 + $6))) * Math_fround(.11999999731779099));
          HEAPF32[$11 >> 2] = $0 + $6;
          HEAPF32[$29 >> 2] = HEAPF32[$29 >> 2] - $12;
          HEAPF32[$26 >> 2] = HEAPF32[$26 >> 2] - $7;
          HEAPF32[$21 >> 2] = HEAPF32[$21 >> 2] - $0;
         }
         $8 = $8 + 8 | 0;
         $37 = $37 - 1 | 0;
         if ($37) {
          continue
         }
         break;
        };
       }
      }
      $33 = HEAP32[261];
      if ($33) {
       $22 = 0;
       $74 = HEAP32[290];
       $28 = Math_fround(-$45);
       $57 = HEAP32[309];
       $75 = HEAP32[306];
       $76 = HEAP32[291];
       $77 = HEAP32[284];
       $78 = HEAP32[320];
       $46 = HEAP32[858];
       $47 = HEAP32[319];
       $36 = HEAP32[857];
       $42 = HEAP32[321];
       $65 = HEAP32[283];
       $44 = HEAP32[316];
       $37 = $44;
       $32 = HEAP32[315];
       $51 = $32;
       $30 = HEAP32[318];
       $58 = $30;
       $26 = HEAP32[317];
       $59 = $26;
       $52 = HEAP32[281];
       $27 = $52;
       $48 = HEAP32[280];
       $13 = $48;
       $8 = 0;
       while (1) {
        $43 = $22 << 2;
        $29 = $43 + $65 | 0;
        $16 = HEAPF32[$29 >> 2];
        block12 : {
         if ($16 <= Math_fround(0.0)) {
          break block12
         }
         $14 = $22 + $42 | 0;
         block13 : {
          if (!HEAPU8[$14 | 0] | HEAPU8[$22 + $36 | 0] > 6) {
           break block13
          }
          $4 = $22 << 1;
          if (!!HEAPU8[$4 + $47 | 0] & HEAPF32[($4 << 2) + $46 >> 2] > Math_fround(2.0000000949949026e-03)) {
           break block13
          }
          $4 = $4 | 1;
          if (!!HEAPU8[$4 + $47 | 0] & HEAPF32[($4 << 2) + $46 >> 2] > Math_fround(2.0000000949949026e-03)) {
           break block13
          }
          $9 = HEAP32[$43 + $78 >> 2];
          $5 = Math_imul($9, 3);
          $4 = $5 << 2;
          $15 = $4 + $77 | 0;
          $3 = ($8 << 2) + $48 | 0;
          $17 = $4 + $48 | 0;
          $12 = Math_fround(Math_fround(Math_fround(HEAPF32[$15 + 4 >> 2] * Math_fround(HEAPF32[$3 + 4 >> 2] - HEAPF32[$17 + 4 >> 2])) + Math_fround(HEAPF32[$15 >> 2] * Math_fround(HEAPF32[$3 >> 2] - HEAPF32[$17 >> 2]))) + Math_fround(HEAPF32[$15 + 8 >> 2] * Math_fround(HEAPF32[$3 + 8 >> 2] - HEAPF32[$17 + 8 >> 2])));
          $0 = HEAPF32[338];
          if ($12 >= $0 | $12 <= Math_fround(-.029999999329447746)) {
           break block13
          }
          $7 = HEAPF32[(($5 >>> 0) / 3 << 2) + $65 >> 2];
          $6 = Math_fround($7 + $16);
          if ($6 <= Math_fround(0.0)) {
           break block13
          }
          $0 = Math_fround(Math_min(Math_fround($0 - $12), Math_fround(.004000000189989805)));
          $6 = Math_fround(Math_fround($0 * $16) / Math_fround($6 + Math_fround(9.999999717180685e-10)));
          $0 = Math_fround($0 - $6);
          $3 = 0;
          while (1) {
           $4 = $3 + $13 | 0;
           $5 = $3 + $15 | 0;
           HEAPF32[$4 >> 2] = HEAPF32[$4 >> 2] + Math_fround(HEAPF32[$5 >> 2] * $6);
           $4 = $3 + $17 | 0;
           HEAPF32[$4 >> 2] = HEAPF32[$4 >> 2] - Math_fround(HEAPF32[$5 >> 2] * $0);
           $3 = $3 + 4 | 0;
           if (($3 | 0) != 12) {
            continue
           }
           break;
          };
          $5 = Math_imul($9, 12) + $52 | 0;
          $3 = 0;
          while (1) {
           $4 = $3 + $13 | 0;
           $0 = HEAPF32[$4 >> 2];
           $9 = $3 + $17 | 0;
           $6 = Math_fround(Math_fround(Math_fround($0 - Math_fround(HEAPF32[$3 + $27 >> 2] + HEAPF32[$9 >> 2])) + HEAPF32[$3 + $5 >> 2]) * Math_fround(.09000000357627869));
           HEAPF32[$4 >> 2] = $0 - $6;
           if (!($7 <= Math_fround(0.0))) {
            HEAPF32[$9 >> 2] = HEAPF32[$9 >> 2] + $6
           }
           $3 = $3 + 4 | 0;
           if (($3 | 0) != 12) {
            continue
           }
           break;
          };
         }
         $7 = HEAPF32[275];
         block17 : {
          if ($7 <= Math_fround(0.0)) {
           break block17
          }
          $0 = Math_fround(0.0);
          $3 = 0;
          while (1) {
           $6 = HEAPF32[$3 + 3440 >> 2];
           $6 = Math_fround(HEAPF32[$3 + $13 >> 2] + Math_fround(Math_fround(Math_fround($6 - HEAPF32[$3 + 1088 >> 2]) * $34) - $6));
           HEAPF32[($10 + 32 | 0) + $3 >> 2] = $6;
           $0 = Math_fround(Math_fround($6 * $6) + $0);
           $3 = $3 + 4 | 0;
           if (($3 | 0) != 12) {
            continue
           }
           break;
          };
          if (!($0 > Math_fround(1.000000013351432e-10)) | Math_fround($7 * $7) <= $0) {
           break block17
          }
          $0 = Math_fround(Math_sqrt($0));
          $6 = Math_fround(Math_fround(1.0) / $0);
          $0 = Math_fround(Math_min(Math_fround($7 - $0), Math_fround(.006000000052154064)));
          $3 = 0;
          while (1) {
           $4 = $3 + $13 | 0;
           $7 = Math_fround(HEAPF32[$4 >> 2] + Math_fround(Math_fround($0 * HEAPF32[($10 + 32 | 0) + $3 >> 2]) * $6));
           HEAPF32[$4 >> 2] = $7;
           HEAPF32[$4 >> 2] = Math_fround(Math_fround(Math_fround(HEAPF32[$3 + $27 >> 2] - $7) + Math_fround(Math_fround(HEAPF32[$3 + 1088 >> 2] - HEAPF32[$3 + 3440 >> 2]) * $68)) * Math_fround(.5)) + $7;
           $3 = $3 + 4 | 0;
           if (($3 | 0) != 12) {
            continue
           }
           break;
          };
         }
         $3 = 0;
         $12 = HEAPF32[338];
         $6 = Math_fround((HEAPU8[$14 | 0] ? $12 : Math_fround(0.0)) + HEAPF32[$43 + $76 >> 2]);
         $4 = 1;
         $53 = $22 << 1;
         $49 = HEAPU8[$22 + $75 | 0];
         while (1) {
          $0 = $6;
          $5 = $3 | $53;
          block18 : {
           if (!HEAPU8[$5 + $47 | 0] | !$49) {
            break block18
           }
           $7 = HEAPF32[($5 << 2) + $46 >> 2];
           if ($7 <= Math_fround(2.0000000949949026e-03)) {
            break block18
           }
           $0 = Math_fround(Math_max(Math_fround($7 + $12), $0));
          }
          HEAPF32[($10 + 60 | 0) + ($3 << 2) >> 2] = $0;
          $3 = 1;
          $5 = $4 & 1;
          $4 = 0;
          if ($5) {
           continue
          }
          break;
         };
         $5 = $47 + $53 | 0;
         block22 : {
          if (!(!HEAPU8[$5 | 0] | !HEAPU8[$5 + 1 | 0])) {
           $20 = Math_imul($22, 6);
           $9 = 1;
           while (1) {
            $5 = Math_imul($4, 12);
            $11 = $5 + $37 | 0;
            $17 = $5 + $51 | 0;
            $15 = $5 + $58 | 0;
            $14 = $5 + $59 | 0;
            $5 = $5 + ($10 + 32 | 0) | 0;
            $0 = Math_fround(0.0);
            $3 = 0;
            while (1) {
             $7 = HEAPF32[$3 + $14 >> 2];
             $12 = Math_fround(Math_fround(Math_fround(HEAPF32[$3 + $15 >> 2] - $7) * $45) + $7);
             HEAPF32[$3 + $5 >> 2] = $12;
             $7 = HEAPF32[$3 + $17 >> 2];
             $0 = Math_fround(Math_fround(Math_fround(HEAPF32[$3 + $13 >> 2] + Math_fround(Math_fround($45 * Math_fround($7 - HEAPF32[$3 + $11 >> 2])) - $7)) * $12) + $0);
             $3 = $3 + 4 | 0;
             if (($3 | 0) != 12) {
              continue
             }
             break;
            };
            $4 = $4 << 2;
            HEAPF32[$4 + ($10 + 20 | 0) >> 2] = HEAPF32[$4 + ($10 + 60 | 0) >> 2] - $0;
            $4 = 1;
            $5 = $9;
            $9 = 0;
            if ($5) {
             continue
            }
            break;
           };
           block219 : {
            $7 = Math_fround(Math_fround(Math_fround(HEAPF32[$10 + 48 >> 2] * HEAPF32[$10 + 36 >> 2]) + Math_fround(HEAPF32[$10 + 44 >> 2] * HEAPF32[$10 + 32 >> 2])) + Math_fround(HEAPF32[$10 + 52 >> 2] * HEAPF32[$10 + 40 >> 2]));
            if ($7 < Math_fround(-.10000000149011612)) {
             $0 = Math_fround(HEAPF32[$10 + 24 >> 2] + HEAPF32[$10 + 20 >> 2]);
             if ($0 > Math_fround(0.0)) {
              break block219
             }
            }
            HEAP8[$22 + $57 | 0] = 0;
            $18 = Math_fround(0.0);
            break block22;
           }
           $18 = Math_fround(Math_fround(Math_fround(Math_min(Math_fround($7 * Math_fround(-2.0)), Math_fround(1.0))) * Math_fround(.5)) * $0);
           HEAP8[$22 + $57 | 0] = $18 > Math_fround(0.0);
           if ($18 <= Math_fround(0.0)) {
            break block22
           }
           $9 = 1;
           if ($8 >>> 0 > 4294967292) {
            break block22
           }
           $14 = $8 + 3 | 0;
           $3 = 0;
           $4 = $8;
           while (1) {
            $5 = $3 + $13 | 0;
            $0 = HEAPF32[$5 >> 2];
            $11 = $5;
            $5 = $3 + $51 | 0;
            $7 = Math_fround(HEAPF32[$5 >> 2] + HEAPF32[$5 + 12 >> 2]);
            $5 = $3 + $37 | 0;
            HEAPF32[$11 >> 2] = $0 + Math_fround(Math_fround(HEAPF32[$3 + $27 >> 2] + Math_fround(Math_fround(Math_fround(Math_fround($7 - Math_fround(HEAPF32[$5 >> 2] + HEAPF32[$5 + 12 >> 2])) * Math_fround(-.5)) * $54) - $0)) * Math_fround(.30000001192092896));
            $3 = $3 + 4 | 0;
            $4 = $4 + 1 | 0;
            if ($14 >>> 0 > $4 >>> 0) {
             continue
            }
            break;
           };
           break block22;
          }
          $9 = 0;
          HEAP8[$22 + $57 | 0] = 0;
          $20 = Math_imul($22, 6);
          $18 = Math_fround(0.0);
         }
         $4 = $20 << 2;
         $21 = $4 + $44 | 0;
         $25 = $4 + $32 | 0;
         $24 = $4 + $26 | 0;
         $23 = $4 + $30 | 0;
         $20 = $43 + $74 | 0;
         $11 = ($53 << 2) + $46 | 0;
         $60 = $8 << 2;
         $61 = $60 + $48 | 0;
         $50 = 0;
         $4 = 1;
         $17 = ($49 | 0) != 0;
         while (1) {
          $15 = $50 | $53;
          block23 : {
           if (!HEAPU8[$15 + $47 | 0]) {
            break block23
           }
           $5 = Math_imul($50, 12);
           $43 = $5 + $25 | 0;
           $49 = $5 + $21 | 0;
           $14 = $5 + $24 | 0;
           $5 = $5 + $23 | 0;
           $3 = 0;
           while (1) {
            $0 = HEAPF32[$3 + $14 >> 2];
            HEAPF32[($10 + 32 | 0) + $3 >> 2] = Math_fround(Math_fround(HEAPF32[$3 + $5 >> 2] - $0) * $45) + $0;
            $0 = HEAPF32[$3 + $43 >> 2];
            HEAPF32[($10 + 20 | 0) + $3 >> 2] = Math_fround(Math_fround(Math_fround(HEAPF32[$3 + $49 >> 2] - $0) * $28) - $0) + HEAPF32[$3 + $13 >> 2];
            $3 = $3 + 4 | 0;
            if (($3 | 0) != 12) {
             continue
            }
            break;
           };
           $12 = HEAPF32[$10 + 32 >> 2];
           $7 = HEAPF32[$10 + 36 >> 2];
           $0 = HEAPF32[$10 + 40 >> 2];
           $16 = Math_fround(Math_fround(Math_fround(Math_fround(Math_fround($12 * HEAPF32[$10 + 20 >> 2]) + $18) + Math_fround($7 * HEAPF32[$10 + 24 >> 2])) + Math_fround($0 * HEAPF32[$10 + 28 >> 2])) - HEAPF32[($10 + 60 | 0) + ($50 << 2) >> 2]);
           if (!($16 < Math_fround(0.0))) {
            if ($17 | $50 | $18 != Math_fround(0.0) | HEAPF32[$11 >> 2] <= Math_fround(2.0000000949949026e-03)) {
             break block23
            }
            $0 = Math_fround(Math_fround($16 + $6) - HEAPF32[($15 << 2) + $46 >> 2]);
            if ($0 <= Math_fround(0.0) | HEAPF32[$29 >> 2] <= Math_fround(0.0)) {
             break block23
            }
            $7 = Math_fround(Math_min(Math_fround($0 * Math_fround(.30000001192092896)), Math_fround(.003000000026077032)));
            $3 = 0;
            while (1) {
             $5 = $3 + $13 | 0;
             $0 = Math_fround(HEAPF32[($10 + 32 | 0) + $3 >> 2] * $7);
             HEAPF32[$5 >> 2] = HEAPF32[$5 >> 2] - $0;
             $5 = $3 + $27 | 0;
             HEAPF32[$5 >> 2] = HEAPF32[$5 >> 2] - $0;
             $3 = $3 + 4 | 0;
             if (($3 | 0) != 12) {
              continue
             }
             break;
            };
            break block23;
           }
           $31 = Math_fround(Math_min(Math_fround(-$16), Math_fround(.006000000052154064)));
           $3 = 0;
           while (1) {
            $5 = $3 + $13 | 0;
            $16 = Math_fround(HEAPF32[$5 >> 2] + Math_fround(HEAPF32[($10 + 32 | 0) + $3 >> 2] * $31));
            HEAPF32[$5 >> 2] = $16;
            HEAPF32[($10 + 8 | 0) + $3 >> 2] = Math_fround(Math_fround(Math_fround(HEAPF32[$3 + $43 >> 2] - HEAPF32[$3 + $49 >> 2]) * $54) + $16) - HEAPF32[$3 + $27 >> 2];
            $3 = $3 + 4 | 0;
            if (($3 | 0) != 12) {
             continue
            }
            break;
           };
           $12 = Math_fround(Math_fround(Math_fround(HEAPF32[$10 + 12 >> 2] * $7) + Math_fround(HEAPF32[$10 + 8 >> 2] * $12)) + Math_fround(HEAPF32[$10 + 16 >> 2] * $0));
           $0 = Math_fround(0.0);
           $3 = 0;
           while (1) {
            $5 = ($10 + 8 | 0) + $3 | 0;
            $7 = Math_fround(HEAPF32[$5 >> 2] - Math_fround(HEAPF32[($10 + 32 | 0) + $3 >> 2] * $12));
            HEAPF32[$5 >> 2] = $7;
            $0 = Math_fround(Math_fround($7 * $7) + $0);
            $3 = $3 + 4 | 0;
            if (($3 | 0) != 12) {
             continue
            }
            break;
           };
           $3 = 0;
           $7 = Math_fround(Math_fround(HEAPF32[345] + $31) * ($9 ? Math_fround(.019999999552965164) : Math_fround(HEAPF32[$20 >> 2] * HEAPF32[336])));
           $0 = Math_fround(Math_sqrt($0));
           $0 = $0 > $7 ? Math_fround($7 / $0) : Math_fround(1.0);
           while (1) {
            $5 = $3 + $13 | 0;
            HEAPF32[$5 >> 2] = HEAPF32[$5 >> 2] - Math_fround(HEAPF32[($10 + 8 | 0) + $3 >> 2] * $0);
            $3 = $3 + 4 | 0;
            if (($3 | 0) != 12) {
             continue
            }
            break;
           };
           if ($12 <= Math_fround(0.0)) {
            break block23
           }
           $3 = 0;
           while (1) {
            $5 = $3 + $27 | 0;
            HEAPF32[$5 >> 2] = HEAPF32[$5 >> 2] + Math_fround(HEAPF32[($10 + 32 | 0) + $3 >> 2] * $12);
            $3 = $3 + 4 | 0;
            if (($3 | 0) != 12) {
             continue
            }
            break;
           };
          }
          $50 = 1;
          $5 = $4;
          $4 = 0;
          if ($5) {
           continue
          }
          break;
         };
         $4 = $61 + 4 | 0;
         if (!(HEAPF32[$4 >> 2] < Math_fround(.003000000026077032))) {
          break block12
         }
         HEAP32[$4 >> 2] = 994352038;
         $0 = HEAPF32[$61 >> 2];
         HEAPF32[$61 >> 2] = $0 + Math_fround(Math_fround(HEAPF32[$52 + $60 >> 2] - $0) * Math_fround(.5));
         $5 = $60 + 8 | 0;
         $4 = $5 + $48 | 0;
         $0 = HEAPF32[$4 >> 2];
         HEAPF32[$4 >> 2] = $0 + Math_fround(Math_fround(HEAPF32[$5 + $52 >> 2] - $0) * Math_fround(.5));
        }
        $37 = $37 + 24 | 0;
        $51 = $51 + 24 | 0;
        $58 = $58 + 24 | 0;
        $59 = $59 + 24 | 0;
        $27 = $27 + 12 | 0;
        $13 = $13 + 12 | 0;
        $8 = $8 + 3 | 0;
        $22 = $22 + 1 | 0;
        if (($22 | 0) != ($33 | 0)) {
         continue
        }
        break;
       };
       $4 = Math_imul($33, 3);
       $8 = $4 >>> 0 <= 1 ? 1 : $4;
       $3 = HEAP32[282];
       $13 = HEAP32[281];
       $4 = HEAP32[280];
       while (1) {
        HEAPF32[$3 >> 2] = Math_fround($66 * Math_fround(HEAPF32[$4 >> 2] - HEAPF32[$13 >> 2])) * $67;
        $4 = $4 + 4 | 0;
        $13 = $13 + 4 | 0;
        $3 = $3 + 4 | 0;
        $8 = $8 - 1 | 0;
        if ($8) {
         continue
        }
        break;
       };
      }
      if (($2 | 0) != ($19 | 0)) {
       continue
      }
      break;
     };
    }
    $22 = 0;
    $11 = __stack_pointer - 16 | 0;
    __stack_pointer = $11;
    $0 = HEAPF32[330];
    block : {
     if ($0 <= Math_fround(0.0)) {
      break block
     }
     $13 = HEAP32[17301];
     $4 = HEAP32[261];
     if (($13 | 0) != ($4 | 0)) {
      HEAP32[17301] = $4;
      (wasm2js_i32$0 = 69200, wasm2js_i32$1 = al(Math_imul($4, 12))), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
      $13 = HEAP32[261];
     }
     if (!$13) {
      break block
     }
     $6 = Math_fround(Math_min(Math_fround(Math_fround($70 * Math_fround(14.0)) * $0), Math_fround(.8999999761581421)));
     $19 = HEAP32[17300];
     $15 = HEAP32[326];
     $14 = HEAP32[327];
     $4 = HEAP32[$14 >> 2];
     $3 = $11 + 8 | 0;
     $9 = HEAP32[282];
     $27 = $9;
     while (1) {
      $22 = $22 + 1 | 0;
      $5 = HEAP32[($22 << 2) + $14 >> 2];
      HEAP32[$3 >> 2] = 0;
      HEAP32[$11 >> 2] = 0;
      HEAP32[$11 + 4 >> 2] = 0;
      if ($4 >>> 0 >= $5 >>> 0) {
       $7 = Math_fround(0.0)
      } else {
       $33 = $5 - $4 | 0;
       $8 = ($4 << 2) + $15 | 0;
       $0 = Math_fround(0.0);
       $7 = Math_fround(0.0);
       $18 = Math_fround(0.0);
       while (1) {
        $17 = Math_imul(HEAP32[$8 >> 2], 12) + $9 | 0;
        $0 = Math_fround($0 + HEAPF32[$17 + 8 >> 2]);
        $7 = Math_fround($7 + HEAPF32[$17 + 4 >> 2]);
        $18 = Math_fround($18 + HEAPF32[$17 >> 2]);
        $8 = $8 + 4 | 0;
        $33 = $33 - 1 | 0;
        if ($33) {
         continue
        }
        break;
       };
       HEAPF32[$11 + 8 >> 2] = $0;
       HEAPF32[$11 + 4 >> 2] = $7;
       HEAPF32[$11 >> 2] = $18;
       $7 = Math_fround(Math_fround(1.0) / Math_fround($5 - $4 >>> 0));
      }
      $8 = 0;
      while (1) {
       $0 = HEAPF32[$8 + $27 >> 2];
       HEAPF32[$8 + $19 >> 2] = ($7 != Math_fround(0.0) ? Math_fround(Math_fround(Math_fround(HEAPF32[$8 + $11 >> 2] * $7) - $0) * $6) : Math_fround(0.0)) + $0;
       $8 = $8 + 4 | 0;
       if (($8 | 0) != 12) {
        continue
       }
       break;
      };
      $27 = $27 + 12 | 0;
      $19 = $19 + 12 | 0;
      $4 = $5;
      if (($13 | 0) != ($22 | 0)) {
       continue
      }
      break;
     };
     if (!$13) {
      break block
     }
     $4 = Math_imul($13, 3);
     $19 = $4 >>> 0 <= 1 ? 1 : $4;
     $8 = HEAP32[282];
     $4 = HEAP32[17300];
     while (1) {
      HEAPF32[$8 >> 2] = HEAPF32[$4 >> 2];
      $4 = $4 + 4 | 0;
      $8 = $8 + 4 | 0;
      $19 = $19 - 1 | 0;
      if ($19) {
       continue
      }
      break;
     };
    }
    __stack_pointer = $11 + 16 | 0;
    $3 = $40;
    if (($3 | 0) != ($1 | 0)) {
     continue
    }
    break;
   };
  }
  HEAP32[856] = HEAP32[746];
  $1 = HEAP32[745];
  HEAP32[854] = HEAP32[744];
  HEAP32[855] = $1;
  $1 = HEAP32[273];
  HEAP32[860] = HEAP32[272];
  HEAP32[861] = $1;
  $1 = HEAP32[275];
  HEAP32[862] = HEAP32[274];
  HEAP32[863] = $1;
  $2 = HEAP32[261];
  if ($2) {
   $1 = HEAP32[289];
   while (1) {
    HEAPF32[$1 >> 2] = HEAPF32[$1 >> 2] * Math_fround(.699999988079071);
    $1 = $1 + 4 | 0;
    $2 = $2 - 1 | 0;
    if ($2) {
     continue
    }
    break;
   };
  }
  $3 = HEAP32[263];
  if ($3) {
   $14 = HEAP32[289];
   $4 = HEAP32[285];
   $8 = HEAP32[280];
   $2 = HEAP32[287];
   $1 = HEAP32[307];
   while (1) {
    block230 : {
     if (HEAPU8[$1 | 0]) {
      break block230
     }
     $40 = HEAP32[$2 + 4 >> 2];
     $19 = Math_imul($40, 12) + $8 | 0;
     $5 = HEAP32[$2 >> 2];
     $9 = Math_imul($5, 12) + $8 | 0;
     $0 = Math_fround(HEAPF32[$19 + 4 >> 2] - HEAPF32[$9 + 4 >> 2]);
     $6 = Math_fround($0 * $0);
     $0 = Math_fround(HEAPF32[$19 >> 2] - HEAPF32[$9 >> 2]);
     $6 = Math_fround($6 + Math_fround($0 * $0));
     $0 = Math_fround(HEAPF32[$19 + 8 >> 2] - HEAPF32[$9 + 8 >> 2]);
     $0 = Math_fround(Math_fround(Math_fround(Math_fround(Math_sqrt(Math_fround($6 + Math_fround($0 * $0)))) * Math_fround(.30000001192092896)) / HEAPF32[$4 >> 2]) + Math_fround(-.30000001192092896));
     if ($0 <= Math_fround(0.0)) {
      break block230
     }
     $5 = ($5 << 2) + $14 | 0;
     $0 = Math_fround($0 * Math_fround(.16500000655651093));
     HEAPF32[$5 >> 2] = HEAPF32[$5 >> 2] + $0;
     $5 = ($40 << 2) + $14 | 0;
     HEAPF32[$5 >> 2] = HEAPF32[$5 >> 2] + $0;
    }
    $2 = $2 + 8 | 0;
    $1 = $1 + 1 | 0;
    $4 = $4 + 4 | 0;
    $3 = $3 - 1 | 0;
    if ($3) {
     continue
    }
    break;
   };
  }
  __stack_pointer = $10 + 80 | 0;
 }
 
 function knots() {
  var $0 = 0, $1 = 0, $2 = 0, $3 = Math_fround(0), $4 = 0, $5 = 0, $6 = Math_fround(0), $7 = 0, $8 = Math_fround(0), $9 = 0, $10 = 0, $11 = 0, $12 = 0, $13 = 0, $14 = 0, $15 = 0, $16 = Math_fround(0), $17 = 0, $18 = 0, $19 = 0, $20 = 0, $21 = 0, $22 = 0, $23 = 0, $24 = 0, $25 = 0, $26 = 0, $27 = 0, $28 = 0, $29 = 0, $30 = Math_fround(0), $31 = Math_fround(0), $32 = Math_fround(0), wasm2js_i32$0 = 0, wasm2js_i32$1 = 0;
  $4 = __stack_pointer - 48 | 0;
  __stack_pointer = $4;
  $5 = HEAP32[886];
  $0 = HEAP32[261];
  if (($5 | 0) != ($0 | 0)) {
   HEAP32[886] = $0;
   (wasm2js_i32$0 = 3548, wasm2js_i32$1 = al($0 << 2)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   (wasm2js_i32$0 = 3552, wasm2js_i32$1 = al(HEAP32[261] << 2)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   $5 = HEAP32[261];
   $0 = al($5);
   HEAP32[857] = $0;
   if ($5) {
    memset($0, 0, $5)
   }
   hangs();
  }
  if ($5) {
   $9 = HEAP32[326];
   $13 = HEAP32[327];
   $17 = HEAP32[284];
   $15 = HEAP32[306];
   $14 = HEAP32[888];
   while (1) {
    $0 = $12 << 2;
    $10 = $0 + $14 | 0;
    HEAP32[$10 >> 2] = 0;
    block3 : {
     if (!HEAPU8[$12 + $15 | 0]) {
      break block3
     }
     $2 = $0 + $13 | 0;
     $0 = HEAP32[$2 + 4 >> 2];
     $1 = HEAP32[$2 >> 2];
     if ($0 >>> 0 <= $1 >>> 0) {
      break block3
     }
     $2 = $0 - $1 | 0;
     $1 = $9 + ($1 << 2) | 0;
     $0 = $17 + Math_imul($12, 12) | 0;
     $16 = HEAPF32[$0 + 8 >> 2];
     $6 = HEAPF32[$0 + 4 >> 2];
     $3 = HEAPF32[$0 >> 2];
     $7 = 0;
     while (1) {
      $0 = $17 + Math_imul(HEAP32[$1 >> 2], 12) | 0;
      $7 = (Math_fround(Math_fround(Math_fround(HEAPF32[$0 + 4 >> 2] * $6) + Math_fround(HEAPF32[$0 >> 2] * $3)) + Math_fround(HEAPF32[$0 + 8 >> 2] * $16)) < Math_fround(-.10000000149011612)) + $7 | 0;
      $1 = $1 + 4 | 0;
      $2 = $2 - 1 | 0;
      if ($2) {
       continue
      }
      break;
     };
     if (!$7) {
      break block3
     }
     HEAP32[$10 >> 2] = 1065353216;
    }
    $12 = $12 + 1 | 0;
    if (($12 | 0) != ($5 | 0)) {
     continue
    }
    break;
   };
  }
  block5 : {
   if (($5 | 0) != HEAP32[844]) {
    $7 = HEAP32[888];
    break block5;
   }
   $7 = HEAP32[888];
   $12 = HEAP32[853];
   if (!$12) {
    break block5
   }
   $17 = HEAP32[847];
   $24 = HEAP32[852];
   $25 = HEAP32[293];
   $9 = HEAP32[849];
   $13 = HEAP32[284];
   $26 = HEAP32[890];
   $27 = HEAP32[303];
   $28 = HEAP32[889];
   $15 = HEAP32[848];
   $14 = HEAP32[850];
   $10 = HEAP32[851];
   while (1) {
    $18 = HEAP32[($19 << 2) + $10 >> 2];
    $20 = $18 << 2;
    $21 = HEAP32[$20 + $14 >> 2];
    HEAP32[$4 + 44 >> 2] = 0;
    HEAP32[$4 + 36 >> 2] = 0;
    HEAP32[$4 + 40 >> 2] = 0;
    $29 = Math_imul($18, 6);
    $22 = Math_imul($18, 12);
    $23 = $22 + $15 | 0;
    $11 = 0;
    while (1) {
     $0 = $11 + $29 | 0;
     $3 = HEAPF32[$28 + ($0 << 2) >> 2];
     if (!($3 <= Math_fround(0.0))) {
      $16 = Math_fround(HEAPF32[$23 + 4 >> 2] * $3);
      $6 = Math_fround(HEAPF32[$23 >> 2] * $3);
      $3 = Math_fround(HEAPF32[$23 + 8 >> 2] * $3);
      $1 = $27 + Math_imul(HEAPU8[$0 + $26 | 0], 48) | 0;
      $0 = 0;
      while (1) {
       $2 = ($4 + 36 | 0) + $0 | 0;
       HEAPF32[$2 >> 2] = Math_fround(Math_fround(Math_fround($16 * HEAPF32[$1 + 4 >> 2]) + Math_fround($6 * HEAPF32[$1 >> 2])) + Math_fround($3 * HEAPF32[$1 + 8 >> 2])) + HEAPF32[$2 >> 2];
       $1 = $1 + 16 | 0;
       $0 = $0 + 4 | 0;
       if (($0 | 0) != 12) {
        continue
       }
       break;
      };
     }
     $11 = $11 + 1 | 0;
     if (($11 | 0) != 6) {
      continue
     }
     break;
    };
    $0 = $9 + $20 | 0;
    $8 = HEAPF32[$0 >> 2];
    $2 = $13 + $22 | 0;
    block8 : {
     block9 : {
      if (!(Math_fround(Math_fround(Math_fround(HEAPF32[$4 + 40 >> 2] * HEAPF32[$2 + 4 >> 2]) + Math_fround(HEAPF32[$4 + 36 >> 2] * HEAPF32[$2 >> 2])) + Math_fround(HEAPF32[$4 + 44 >> 2] * HEAPF32[$2 + 8 >> 2])) >= Math_fround(-.10000000149011612))) {
       if ($8 >= Math_fround(90.0)) {
        break block8
       }
       $8 = Math_fround($8 + Math_fround(1.0));
       break block9;
      }
      $8 = Math_fround(Math_max(Math_fround($8 + Math_fround(-.25)), Math_fround(0.0)));
     }
     HEAPF32[$0 >> 2] = $8;
    }
    $2 = Math_imul($21, 12) + $25 | 0;
    $0 = $25 + $22 | 0;
    $1 = 0;
    while (1) {
     HEAPF32[($4 + 24 | 0) + $1 >> 2] = HEAPF32[$1 + $0 >> 2] - HEAPF32[$1 + $2 >> 2];
     $1 = $1 + 4 | 0;
     if (($1 | 0) != 12) {
      continue
     }
     break;
    };
    $11 = 0;
    HEAP32[$4 + 20 >> 2] = 0;
    HEAP32[$4 + 12 >> 2] = 0;
    HEAP32[$4 + 16 >> 2] = 0;
    $30 = HEAPF32[$4 + 32 >> 2];
    $31 = HEAPF32[$4 + 28 >> 2];
    $32 = HEAPF32[$4 + 24 >> 2];
    while (1) {
     $0 = $11 + $29 | 0;
     $3 = HEAPF32[$28 + ($0 << 2) >> 2];
     if (!($3 <= Math_fround(0.0))) {
      $16 = Math_fround($31 * $3);
      $6 = Math_fround($32 * $3);
      $3 = Math_fround($30 * $3);
      $1 = $27 + Math_imul(HEAPU8[$0 + $26 | 0], 48) | 0;
      $0 = 0;
      while (1) {
       $2 = ($4 + 12 | 0) + $0 | 0;
       HEAPF32[$2 >> 2] = Math_fround(Math_fround(Math_fround($16 * HEAPF32[$1 + 4 >> 2]) + Math_fround($6 * HEAPF32[$1 >> 2])) + Math_fround($3 * HEAPF32[$1 + 8 >> 2])) + HEAPF32[$2 >> 2];
       $1 = $1 + 16 | 0;
       $0 = $0 + 4 | 0;
       if (($0 | 0) != 12) {
        continue
       }
       break;
      };
     }
     $11 = $11 + 1 | 0;
     if (($11 | 0) != 6) {
      continue
     }
     break;
    };
    $0 = $18 + $24 | 0;
    $1 = !(!($8 < Math_fround(90.0)) | $8 <= Math_fround(0.0)) & HEAPF32[$4 + 16 >> 2] < Math_fround(0.0);
    HEAP8[$0 | 0] = $1;
    block14 : {
     block13 : {
      if (!(!HEAPU8[$21 + $24 | 0] | HEAPU8[$17 + $21 | 0] > 5)) {
       HEAP8[$0 | 0] = 1;
       break block13;
      }
      if (!$1) {
       break block14
      }
     }
     HEAP32[$7 + $20 >> 2] = 1065353216;
    }
    $19 = $19 + 1 | 0;
    if (($19 | 0) != ($12 | 0)) {
     continue
    }
    break;
   };
  }
  $15 = HEAP32[326];
  $13 = HEAP32[327];
  $9 = 0;
  while (1) {
   block17 : {
    if ($5) {
     $1 = HEAP32[$13 >> 2];
     $0 = 0;
     while (1) {
      $14 = ($0 << 2) + $7 | 0;
      $6 = HEAPF32[$14 >> 2];
      $2 = $0 + 1 | 0;
      $10 = HEAP32[$13 + ($2 << 2) >> 2];
      if ($1 >>> 0 < $10 >>> 0) {
       $0 = $10 - $1 | 0;
       $1 = $15 + ($1 << 2) | 0;
       $3 = HEAPF32[342];
       while (1) {
        $6 = Math_fround(Math_max(Math_fround(HEAPF32[(HEAP32[$1 >> 2] << 2) + $7 >> 2] - $3), $6));
        $1 = $1 + 4 | 0;
        $0 = $0 - 1 | 0;
        if ($0) {
         continue
        }
        break;
       };
      }
      HEAPF32[$14 >> 2] = $6;
      $1 = $10;
      $0 = $2;
      if (($0 | 0) != ($5 | 0)) {
       continue
      }
      break;
     };
     $9 = $9 + 1 | 0;
     if (($9 | 0) != 4) {
      continue
     }
     $1 = HEAP32[887];
     $0 = $5;
     while (1) {
      $6 = HEAPF32[$7 >> 2];
      $3 = HEAPF32[$1 >> 2];
      block19 : {
       if (!($6 <= $3)) {
        $8 = Math_fround(Math_min($6, Math_fround($3 + Math_fround(.20000000298023224))));
        break block19;
       }
       $8 = Math_fround(Math_max($6, Math_fround($3 - HEAPF32[343])));
      }
      HEAPF32[$1 >> 2] = $8;
      $7 = $7 + 4 | 0;
      $1 = $1 + 4 | 0;
      $0 = $0 - 1 | 0;
      if ($0) {
       continue
      }
      break;
     };
     $10 = HEAP32[268];
     $1 = HEAP32[857];
     $0 = HEAP32[887];
     while (1) {
      block21 : {
       if (HEAPF32[$0 >> 2] <= Math_fround(.5)) {
        $2 = 0
       } else {
        $2 = HEAPU8[$1 | 0];
        if ($10 | $2 >>> 0 > 199 | HEAPF32[275] > Math_fround(0.0)) {
         break block21
        }
        $2 = $2 + 1 | 0;
       }
       HEAP8[$1 | 0] = $2;
      }
      $0 = $0 + 4 | 0;
      $1 = $1 + 1 | 0;
      $5 = $5 - 1 | 0;
      if ($5) {
       continue
      }
      break;
     };
     break block17;
    }
    $9 = $9 + 1 | 0;
    if (($9 | 0) != 4) {
     continue
    }
   }
   break;
  };
  __stack_pointer = $4 + 48 | 0;
 }
 
 function contacts($0, $1, $2) {
  var $3 = 0, $4 = 0, $5 = 0, $6 = 0, $7 = 0, $8 = 0, $9 = 0, $10 = Math_fround(0), $11 = 0, $12 = 0, $13 = 0, $14 = Math_fround(0), $15 = Math_fround(0), $16 = 0, $17 = Math_fround(0), $18 = 0, $19 = 0, $20 = 0, $21 = 0, $22 = 0, $23 = 0, $24 = 0, $25 = 0, $26 = 0, $27 = 0, $28 = 0, $29 = 0, $30 = Math_fround(0), $31 = 0, $32 = 0, $33 = 0, $34 = 0, $35 = 0, $36 = 0, $37 = 0, $38 = 0, $39 = 0, $40 = 0, $41 = 0, $42 = 0, $43 = 0, $44 = 0, $45 = 0, $46 = 0, $47 = 0, $48 = 0, $49 = 0, $50 = 0, $51 = 0, $52 = 0, $53 = 0, $54 = 0, $55 = 0, wasm2js_i32$0 = 0, wasm2js_i32$1 = 0;
  $4 = __stack_pointer - 160 | 0;
  __stack_pointer = $4;
  $6 = HEAP32[264];
  if (($6 | 0) != HEAP32[891]) {
   HEAP32[891] = $6;
   (wasm2js_i32$0 = 3568, wasm2js_i32$1 = al(Math_imul($6, 12))), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   (wasm2js_i32$0 = 3572, wasm2js_i32$1 = al(Math_imul(HEAP32[264], 12))), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   (wasm2js_i32$0 = 3576, wasm2js_i32$1 = al(Math_imul(HEAP32[264], 12))), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   (wasm2js_i32$0 = 3580, wasm2js_i32$1 = al(Math_imul(HEAP32[264], 12))), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  }
  $20 = HEAP32[896];
  $6 = HEAP32[261];
  block1 : {
   if (($20 | 0) == ($6 | 0)) {
    break block1
   }
   HEAP32[896] = $6;
   (wasm2js_i32$0 = 3588, wasm2js_i32$1 = al($6 << 3)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   (wasm2js_i32$0 = 3592, wasm2js_i32$1 = al(HEAP32[261] << 1)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   (wasm2js_i32$0 = 3432, wasm2js_i32$1 = al(HEAP32[261] << 3)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   (wasm2js_i32$0 = 3516, wasm2js_i32$1 = al(HEAP32[261] << 3)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   $2 = 2;
   $20 = HEAP32[261];
   if (!($20 & 2147483647)) {
    break block1
   }
   memset(HEAP32[897], 255, $20 << 3);
  }
  HEAP32[899] = HEAP32[899] + 1;
  $11 = HEAP32[264];
  if ($11) {
   $6 = Math_imul($11, 3);
   $12 = $6 >>> 0 <= 1 ? 1 : $6;
   $6 = HEAP32[895];
   $7 = HEAP32[894];
   $16 = HEAP32[893];
   $13 = HEAP32[892];
   $3 = HEAP32[300];
   $5 = HEAP32[301];
   $9 = HEAP32[298];
   $8 = HEAP32[299];
   while (1) {
    $14 = HEAPF32[$3 >> 2];
    $15 = HEAPF32[$5 >> 2];
    $10 = HEAPF32[$9 >> 2];
    $17 = Math_fround(HEAPF32[$8 >> 2] - $10);
    HEAPF32[$13 >> 2] = Math_fround($17 * $0) + $10;
    HEAPF32[$16 >> 2] = HEAPF32[$9 >> 2] + Math_fround($17 * $1);
    $14 = Math_fround($15 - $14);
    HEAPF32[$7 >> 2] = HEAPF32[$3 >> 2] + Math_fround($14 * $0);
    HEAPF32[$6 >> 2] = HEAPF32[$3 >> 2] + Math_fround($14 * $1);
    $8 = $8 + 4 | 0;
    $9 = $9 + 4 | 0;
    $5 = $5 + 4 | 0;
    $3 = $3 + 4 | 0;
    $13 = $13 + 4 | 0;
    $16 = $16 + 4 | 0;
    $7 = $7 + 4 | 0;
    $6 = $6 + 4 | 0;
    $12 = $12 - 1 | 0;
    if ($12) {
     continue
    }
    break;
   };
  }
  block4 : {
   if (!$2) {
    if (!$20) {
     break block4
    }
    $27 = HEAP32[319];
    $28 = HEAP32[858];
    $8 = HEAP32[884];
    $13 = HEAP32[318];
    $25 = HEAP32[317];
    $19 = HEAP32[316];
    $33 = HEAP32[315];
    $39 = HEAP32[895];
    $31 = HEAP32[894];
    $34 = HEAP32[893];
    $32 = HEAP32[898];
    $41 = HEAP32[302];
    $7 = HEAP32[892];
    $35 = HEAP32[879];
    $40 = HEAP32[280];
    $47 = HEAP32[897];
    $48 = HEAP8[3540] & 1;
    $16 = 0;
    while (1) {
     $49 = $16 << 1;
     $11 = $40 + Math_imul($16, 12) | 0;
     $2 = 1;
     $12 = 0;
     while (1) {
      $18 = $12 | $49;
      $9 = $18 << 2;
      $45 = $9 + $47 | 0;
      block6 : {
       if (HEAP32[$45 >> 2] == -1) {
        HEAP8[$18 + $27 | 0] = 0;
        break block6;
       }
       $42 = $9 + $35 | 0;
       $43 = HEAP32[$42 >> 2];
       $6 = $41 + Math_imul($43, 12) | 0;
       $44 = HEAP32[$6 >> 2];
       $26 = HEAP32[$6 + 4 >> 2];
       $46 = HEAP32[$6 + 8 >> 2];
       $14 = near3($11, $7 + Math_imul($44, 12) | 0, $7 + Math_imul($26, 12) | 0, $7 + Math_imul($46, 12) | 0, $4 + 112 | 0);
       $50 = $18 + $32 | 0;
       $29 = HEAPU8[$50 | 0];
       $5 = 0;
       HEAP32[$4 + 40 >> 2] = 0;
       HEAP32[$4 + 32 >> 2] = 0;
       HEAP32[$4 + 36 >> 2] = 0;
       HEAP32[$4 + 8 >> 2] = 0;
       HEAP32[$4 >> 2] = 0;
       HEAP32[$4 + 4 >> 2] = 0;
       HEAP32[$4 + 152 >> 2] = 0;
       HEAP32[$4 + 144 >> 2] = 0;
       HEAP32[$4 + 148 >> 2] = 0;
       HEAP32[$4 + 136 >> 2] = 0;
       HEAP32[$4 + 128 >> 2] = 0;
       HEAP32[$4 + 132 >> 2] = 0;
       while (1) {
        $23 = $5 << 2;
        $3 = Math_imul(HEAP32[$23 + $6 >> 2], 12);
        $21 = $3 + $7 | 0;
        $36 = $3 + $34 | 0;
        $22 = $3 + $31 | 0;
        $53 = $3 + $39 | 0;
        $0 = HEAPF32[$23 + ($4 + 112 | 0) >> 2];
        $3 = -12;
        while (1) {
         $23 = ($4 + $3 | 0) + 44 | 0;
         HEAPF32[$23 >> 2] = HEAPF32[$23 >> 2] + Math_fround(HEAPF32[($3 + $21 | 0) + 12 >> 2] * $0);
         $23 = ($3 + $4 | 0) + 12 | 0;
         HEAPF32[$23 >> 2] = HEAPF32[$23 >> 2] + Math_fround(HEAPF32[($3 + $36 | 0) + 12 >> 2] * $0);
         $23 = ($4 + $3 | 0) + 156 | 0;
         HEAPF32[$23 >> 2] = HEAPF32[$23 >> 2] + Math_fround(HEAPF32[($3 + $22 | 0) + 12 >> 2] * $0);
         $23 = ($4 + $3 | 0) + 140 | 0;
         HEAPF32[$23 >> 2] = HEAPF32[$23 >> 2] + Math_fround(HEAPF32[($3 + $53 | 0) + 12 >> 2] * $0);
         $3 = $3 + 4 | 0;
         if ($3) {
          continue
         }
         break;
        };
        $5 = $5 + 1 | 0;
        if (($5 | 0) != 3) {
         continue
        }
        break;
       };
       $5 = Math_imul($12, 12);
       $12 = $5 + $33 | 0;
       $23 = $5 + $19 | 0;
       $21 = $5 + $25 | 0;
       $5 = $5 + $13 | 0;
       $3 = -12;
       while (1) {
        HEAPF32[($3 + $12 | 0) + 12 >> 2] = HEAPF32[($4 + $3 | 0) + 44 >> 2];
        HEAPF32[($3 + $23 | 0) + 12 >> 2] = HEAPF32[($3 + $4 | 0) + 12 >> 2];
        HEAPF32[($3 + $21 | 0) + 12 >> 2] = HEAPF32[($4 + $3 | 0) + 156 >> 2];
        HEAPF32[($3 + $5 | 0) + 12 >> 2] = HEAPF32[($4 + $3 | 0) + 140 >> 2];
        $3 = $3 + 4 | 0;
        if ($3) {
         continue
        }
        break;
       };
       $1 = Math_fround(Math_fround(Math_fround(HEAPF32[$4 + 148 >> 2] * Math_fround(HEAPF32[$11 + 4 >> 2] - HEAPF32[$4 + 36 >> 2])) + Math_fround(HEAPF32[$4 + 144 >> 2] * Math_fround(HEAPF32[$11 >> 2] - HEAPF32[$4 + 32 >> 2]))) + Math_fround(HEAPF32[$4 + 152 >> 2] * Math_fround(HEAPF32[$11 + 8 >> 2] - HEAPF32[$4 + 40 >> 2])));
       $0 = Math_fround(0.0);
       $5 = $9 + $28 | 0;
       if ($48) {
        $0 = Math_fround(Math_fround(Math_fround(HEAPF32[$8 + ($26 << 2) >> 2] * HEAPF32[$4 + 116 >> 2]) + Math_fround(HEAPF32[$8 + ($44 << 2) >> 2] * HEAPF32[$4 + 112 >> 2])) + Math_fround(HEAPF32[$8 + ($46 << 2) >> 2] * HEAPF32[$4 + 120 >> 2]))
       }
       HEAPF32[$5 >> 2] = $0;
       $5 = $18 + $27 | 0;
       if ($1 <= ($29 ? Math_fround(-.14000000059604645) : Math_fround(-.05000000074505806))) {
        $12 = 0
       } else {
        $0 = Math_fround($1 * $1);
        $12 = Math_fround($14 - $0) < Math_fround(Math_fround($0 * ($29 ? Math_fround(1.0) : Math_fround(.25))) + Math_fround(3.9999998989515007e-04));
       }
       HEAP8[$5 | 0] = $12;
       HEAP32[$42 >> 2] = $43;
       $0 = HEAPF32[$4 + 116 >> 2];
       $14 = HEAPF32[$4 + 112 >> 2];
       $12 = $0 > $14;
       HEAP32[$45 >> 2] = HEAP32[$6 + ((HEAPF32[$4 + 120 >> 2] > ($12 ? $0 : $14) ? 2 : $12) << 2) >> 2];
       HEAP8[$50 | 0] = !($1 >= Math_fround(-2.0000000949949026e-03)) & HEAPU8[$5 | 0] != 0;
      }
      $12 = 1;
      $6 = $2;
      $2 = 0;
      if ($6) {
       continue
      }
      break;
     };
     $33 = $33 + 24 | 0;
     $19 = $19 + 24 | 0;
     $25 = $25 + 24 | 0;
     $13 = $13 + 24 | 0;
     $16 = $16 + 1 | 0;
     if (($16 | 0) != ($20 | 0)) {
      continue
     }
     break;
    };
    break block4;
   }
   fill(HEAP32[892], $11, Math_fround(.05000000074505806));
   $33 = HEAP32[261];
   block11 : {
    if (!$33) {
     $33 = 0;
     $10 = HEAPF32[335];
     $14 = Math_fround($10 * $10);
     break block11;
    }
    $53 = ($2 | 0) != 1;
    $16 = 0;
    while (1) {
     block29 : {
      block12 : {
       if (!(HEAP32[899] + $16 & 1) | $53) {
        break block12
       }
       if (HEAPU8[HEAP32[306] + $16 | 0]) {
        if (HEAPF32[HEAP32[858] + ($16 << 3) >> 2] >= Math_fround(2.0000000949949026e-03)) {
         break block12
        }
       }
       $29 = HEAP32[319];
       $46 = $16 << 1;
       if (HEAPU8[($29 + $46 | 0) + 1 | 0]) {
        break block12
       }
       $9 = 0;
       $39 = HEAP32[315] + $25 | 0;
       $31 = HEAP32[316] + $25 | 0;
       $34 = HEAP32[317] + $25 | 0;
       $32 = HEAP32[318] + $25 | 0;
       $8 = HEAP32[280] + Math_imul($16, 12) | 0;
       $41 = HEAP32[858];
       $20 = HEAP32[884];
       $35 = HEAPU8[3540];
       $40 = HEAP32[895];
       $47 = HEAP32[894];
       $48 = HEAP32[893];
       $49 = HEAP32[898];
       $45 = HEAP32[305];
       $42 = HEAP32[304];
       $27 = HEAP32[302];
       $19 = HEAP32[892];
       $50 = HEAP32[879];
       $23 = HEAP32[897];
       $13 = 1;
       while (1) {
        $18 = $9 | $46;
        $28 = $18 << 2;
        $43 = $28 + $23 | 0;
        $7 = HEAP32[$43 >> 2];
        block15 : {
         if (($7 | 0) == -1) {
          HEAP8[$18 + $29 | 0] = 0;
          break block15;
         }
         $44 = $28 + $50 | 0;
         $11 = HEAP32[$44 >> 2];
         $6 = $27 + Math_imul($11, 12) | 0;
         $26 = HEAP32[$6 >> 2];
         $21 = HEAP32[$6 + 4 >> 2];
         $36 = HEAP32[$6 + 8 >> 2];
         $17 = near3($8, $19 + Math_imul($26, 12) | 0, $19 + Math_imul($21, 12) | 0, $19 + Math_imul($36, 12) | 0, $4 + 80 | 0);
         block17 : {
          $1 = HEAPF32[$4 + 80 >> 2];
          block16 : {
           if ($1 <= Math_fround(0.0)) {
            break block16
           }
           $14 = HEAPF32[$4 + 84 >> 2];
           if ($14 <= Math_fround(0.0)) {
            break block16
           }
           $15 = HEAPF32[$4 + 88 >> 2];
           if ($15 > Math_fround(0.0)) {
            break block17
           }
          }
          $11 = 0;
          $1 = Math_fround(9.0);
          while (1) {
           block19 : {
            $6 = $42 + ($7 << 2) | 0;
            $5 = HEAP32[$6 >> 2];
            $26 = HEAP32[$6 + 4 >> 2];
            if ($5 >>> 0 >= $26 >>> 0) {
             $6 = $7;
             break block19;
            }
            $0 = HEAPF32[$8 + 8 >> 2];
            $14 = HEAPF32[$8 + 4 >> 2];
            $15 = HEAPF32[$8 >> 2];
            $6 = $7;
            while (1) {
             $21 = $27 + Math_imul(HEAP32[$45 + ($5 << 2) >> 2], 12) | 0;
             $3 = 0;
             while (1) {
              $36 = HEAP32[$3 + $21 >> 2];
              $12 = $19 + Math_imul($36, 12) | 0;
              $10 = Math_fround($14 - HEAPF32[$12 + 4 >> 2]);
              $17 = Math_fround($10 * $10);
              $10 = Math_fround($15 - HEAPF32[$12 >> 2]);
              $17 = Math_fround($17 + Math_fround($10 * $10));
              $10 = Math_fround($0 - HEAPF32[$12 + 8 >> 2]);
              $10 = Math_fround($17 + Math_fround($10 * $10));
              $12 = $10 < $1;
              $1 = $12 ? $10 : $1;
              $6 = $12 ? $36 : $6;
              $3 = $3 + 4 | 0;
              if (($3 | 0) != 12) {
               continue
              }
              break;
             };
             $5 = $5 + 1 | 0;
             if (($26 | 0) != ($5 | 0)) {
              continue
             }
             break;
            };
            if (($6 | 0) == ($7 | 0)) {
             break block19
            }
            $5 = $11 >>> 0 < 5;
            $7 = $6;
            $11 = $11 + 1 | 0;
            if ($5) {
             continue
            }
           }
           break;
          };
          $21 = $18 + $49 | 0;
          $7 = HEAPU8[$21 | 0];
          $12 = 0;
          HEAP32[$4 + 120 >> 2] = HEAP32[258];
          $5 = HEAP32[257];
          HEAP32[$4 + 112 >> 2] = HEAP32[256];
          HEAP32[$4 + 116 >> 2] = $5;
          $6 = $42 + ($6 << 2) | 0;
          $11 = HEAP32[$6 + 4 >> 2];
          $5 = HEAP32[$6 >> 2];
          block21 : {
           if ($11 >>> 0 <= $5 >>> 0) {
            $0 = Math_fround(9.0);
            $14 = Math_fround(1.0);
            $17 = Math_fround(0.0);
            $15 = Math_fround(0.0);
            $11 = 0;
            break block21;
           }
           $6 = $11 - $5 | 0;
           $3 = $45 + ($5 << 2) | 0;
           $14 = Math_fround(1.0);
           $11 = 0;
           $0 = Math_fround(9.0);
           $17 = Math_fround(0.0);
           $15 = Math_fround(0.0);
           while (1) {
            $5 = HEAP32[$3 >> 2];
            $26 = $27 + Math_imul($5, 12) | 0;
            $1 = near3($8, $19 + Math_imul(HEAP32[$26 >> 2], 12) | 0, $19 + Math_imul(HEAP32[$26 + 4 >> 2], 12) | 0, $19 + Math_imul(HEAP32[$26 + 8 >> 2], 12) | 0, $4 + 96 | 0);
            if (!($1 >= $0)) {
             $17 = HEAPF32[$4 + 104 >> 2];
             $15 = HEAPF32[$4 + 100 >> 2];
             $14 = HEAPF32[$4 + 96 >> 2];
             $11 = $5;
             $0 = $1;
            }
            $3 = $3 + 4 | 0;
            $6 = $6 - 1 | 0;
            if ($6) {
             continue
            }
            break;
           };
           HEAPF32[$4 + 120 >> 2] = $17;
           HEAPF32[$4 + 116 >> 2] = $15;
          }
          HEAPF32[$4 + 112 >> 2] = $14;
          HEAP32[$4 + 40 >> 2] = 0;
          HEAP32[$4 + 32 >> 2] = 0;
          HEAP32[$4 + 36 >> 2] = 0;
          HEAP32[$4 + 8 >> 2] = 0;
          HEAP32[$4 >> 2] = 0;
          HEAP32[$4 + 4 >> 2] = 0;
          HEAP32[$4 + 152 >> 2] = 0;
          HEAP32[$4 + 144 >> 2] = 0;
          HEAP32[$4 + 148 >> 2] = 0;
          HEAP32[$4 + 136 >> 2] = 0;
          HEAP32[$4 + 128 >> 2] = 0;
          HEAP32[$4 + 132 >> 2] = 0;
          $6 = $27 + Math_imul($11, 12) | 0;
          while (1) {
           $3 = $12 << 2;
           $5 = Math_imul(HEAP32[$3 + $6 >> 2], 12);
           $26 = $5 + $19 | 0;
           $36 = $5 + $48 | 0;
           $22 = $5 + $47 | 0;
           $5 = $5 + $40 | 0;
           $1 = HEAPF32[$3 + ($4 + 112 | 0) >> 2];
           $3 = -12;
           while (1) {
            $24 = ($4 + $3 | 0) + 44 | 0;
            HEAPF32[$24 >> 2] = HEAPF32[$24 >> 2] + Math_fround(HEAPF32[($3 + $26 | 0) + 12 >> 2] * $1);
            $24 = ($3 + $4 | 0) + 12 | 0;
            HEAPF32[$24 >> 2] = HEAPF32[$24 >> 2] + Math_fround(HEAPF32[($3 + $36 | 0) + 12 >> 2] * $1);
            $24 = ($4 + $3 | 0) + 156 | 0;
            HEAPF32[$24 >> 2] = HEAPF32[$24 >> 2] + Math_fround(HEAPF32[($3 + $22 | 0) + 12 >> 2] * $1);
            $24 = ($4 + $3 | 0) + 140 | 0;
            HEAPF32[$24 >> 2] = HEAPF32[$24 >> 2] + Math_fround(HEAPF32[($3 + $5 | 0) + 12 >> 2] * $1);
            $3 = $3 + 4 | 0;
            if ($3) {
             continue
            }
            break;
           };
           $12 = $12 + 1 | 0;
           if (($12 | 0) != 3) {
            continue
           }
           break;
          };
          $5 = Math_imul($9, 12);
          $12 = $5 + $39 | 0;
          $9 = $5 + $31 | 0;
          $26 = $5 + $34 | 0;
          $5 = $5 + $32 | 0;
          $3 = -12;
          while (1) {
           HEAPF32[($3 + $12 | 0) + 12 >> 2] = HEAPF32[($4 + $3 | 0) + 44 >> 2];
           HEAPF32[($3 + $9 | 0) + 12 >> 2] = HEAPF32[($3 + $4 | 0) + 12 >> 2];
           HEAPF32[($3 + $26 | 0) + 12 >> 2] = HEAPF32[($4 + $3 | 0) + 156 >> 2];
           HEAPF32[($3 + $5 | 0) + 12 >> 2] = HEAPF32[($4 + $3 | 0) + 140 >> 2];
           $3 = $3 + 4 | 0;
           if ($3) {
            continue
           }
           break;
          };
          $1 = Math_fround(Math_fround(Math_fround(HEAPF32[$4 + 148 >> 2] * Math_fround(HEAPF32[$8 + 4 >> 2] - HEAPF32[$4 + 36 >> 2])) + Math_fround(HEAPF32[$4 + 144 >> 2] * Math_fround(HEAPF32[$8 >> 2] - HEAPF32[$4 + 32 >> 2]))) + Math_fround(HEAPF32[$4 + 152 >> 2] * Math_fround(HEAPF32[$8 + 8 >> 2] - HEAPF32[$4 + 40 >> 2])));
          $10 = Math_fround(0.0);
          $5 = $28 + $41 | 0;
          if ($35 & 1) {
           $10 = Math_fround(Math_fround(Math_fround(HEAPF32[$20 + (HEAP32[$6 + 4 >> 2] << 2) >> 2] * $15) + Math_fround(HEAPF32[$20 + (HEAP32[$6 >> 2] << 2) >> 2] * $14)) + Math_fround(HEAPF32[$20 + (HEAP32[$6 + 8 >> 2] << 2) >> 2] * $17))
          }
          HEAPF32[$5 >> 2] = $10;
          $5 = $18 + $29 | 0;
          if ($1 <= ($7 ? Math_fround(-.14000000059604645) : Math_fround(-.05000000074505806))) {
           $7 = 0
          } else {
           $10 = $0;
           $0 = Math_fround($1 * $1);
           $7 = Math_fround($10 - $0) < Math_fround(Math_fround($0 * ($7 ? Math_fround(1.0) : Math_fround(.25))) + Math_fround(3.9999998989515007e-04));
          }
          HEAP8[$5 | 0] = $7;
          HEAP32[$44 >> 2] = $11;
          $7 = $14 < $15;
          HEAP32[$43 >> 2] = HEAP32[$6 + ((($7 ? $15 : $14) < $17 ? 2 : $7) << 2) >> 2];
          HEAP8[$21 | 0] = !($1 >= Math_fround(-2.0000000949949026e-03)) & HEAPU8[$5 | 0] != 0;
          break block15;
         }
         $22 = $18 + $49 | 0;
         $7 = HEAPU8[$22 | 0];
         $12 = 0;
         HEAP32[$4 + 40 >> 2] = 0;
         HEAP32[$4 + 32 >> 2] = 0;
         HEAP32[$4 + 36 >> 2] = 0;
         HEAP32[$4 + 8 >> 2] = 0;
         HEAP32[$4 >> 2] = 0;
         HEAP32[$4 + 4 >> 2] = 0;
         HEAP32[$4 + 152 >> 2] = 0;
         HEAP32[$4 + 144 >> 2] = 0;
         HEAP32[$4 + 148 >> 2] = 0;
         HEAP32[$4 + 136 >> 2] = 0;
         HEAP32[$4 + 128 >> 2] = 0;
         HEAP32[$4 + 132 >> 2] = 0;
         while (1) {
          $3 = $12 << 2;
          $5 = Math_imul(HEAP32[$3 + $6 >> 2], 12);
          $24 = $5 + $19 | 0;
          $51 = $5 + $48 | 0;
          $54 = $5 + $47 | 0;
          $5 = $5 + $40 | 0;
          $0 = HEAPF32[$3 + ($4 + 80 | 0) >> 2];
          $3 = -12;
          while (1) {
           $37 = ($4 + $3 | 0) + 44 | 0;
           HEAPF32[$37 >> 2] = HEAPF32[$37 >> 2] + Math_fround(HEAPF32[($3 + $24 | 0) + 12 >> 2] * $0);
           $37 = ($3 + $4 | 0) + 12 | 0;
           HEAPF32[$37 >> 2] = HEAPF32[$37 >> 2] + Math_fround(HEAPF32[($3 + $51 | 0) + 12 >> 2] * $0);
           $37 = ($4 + $3 | 0) + 156 | 0;
           HEAPF32[$37 >> 2] = HEAPF32[$37 >> 2] + Math_fround(HEAPF32[($3 + $54 | 0) + 12 >> 2] * $0);
           $37 = ($4 + $3 | 0) + 140 | 0;
           HEAPF32[$37 >> 2] = HEAPF32[$37 >> 2] + Math_fround(HEAPF32[($3 + $5 | 0) + 12 >> 2] * $0);
           $3 = $3 + 4 | 0;
           if ($3) {
            continue
           }
           break;
          };
          $12 = $12 + 1 | 0;
          if (($12 | 0) != 3) {
           continue
          }
          break;
         };
         $5 = Math_imul($9, 12);
         $12 = $5 + $39 | 0;
         $9 = $5 + $31 | 0;
         $24 = $5 + $34 | 0;
         $5 = $5 + $32 | 0;
         $3 = -12;
         while (1) {
          HEAPF32[($3 + $12 | 0) + 12 >> 2] = HEAPF32[($4 + $3 | 0) + 44 >> 2];
          HEAPF32[($3 + $9 | 0) + 12 >> 2] = HEAPF32[($3 + $4 | 0) + 12 >> 2];
          HEAPF32[($3 + $24 | 0) + 12 >> 2] = HEAPF32[($4 + $3 | 0) + 156 >> 2];
          HEAPF32[($3 + $5 | 0) + 12 >> 2] = HEAPF32[($4 + $3 | 0) + 140 >> 2];
          $3 = $3 + 4 | 0;
          if ($3) {
           continue
          }
          break;
         };
         $0 = Math_fround(Math_fround(Math_fround(HEAPF32[$4 + 148 >> 2] * Math_fround(HEAPF32[$8 + 4 >> 2] - HEAPF32[$4 + 36 >> 2])) + Math_fround(HEAPF32[$4 + 144 >> 2] * Math_fround(HEAPF32[$8 >> 2] - HEAPF32[$4 + 32 >> 2]))) + Math_fround(HEAPF32[$4 + 152 >> 2] * Math_fround(HEAPF32[$8 + 8 >> 2] - HEAPF32[$4 + 40 >> 2])));
         $10 = Math_fround(0.0);
         $5 = $28 + $41 | 0;
         if ($35 & 1) {
          $10 = Math_fround(Math_fround(Math_fround(HEAPF32[$20 + ($21 << 2) >> 2] * $14) + Math_fround(HEAPF32[$20 + ($26 << 2) >> 2] * $1)) + Math_fround(HEAPF32[$20 + ($36 << 2) >> 2] * $15))
         }
         HEAPF32[$5 >> 2] = $10;
         $5 = $18 + $29 | 0;
         if ($0 <= ($7 ? Math_fround(-.14000000059604645) : Math_fround(-.05000000074505806))) {
          $7 = 0
         } else {
          $10 = Math_fround($0 * $0);
          $7 = Math_fround($17 - $10) < Math_fround(Math_fround($10 * ($7 ? Math_fround(1.0) : Math_fround(.25))) + Math_fround(3.9999998989515007e-04));
         }
         HEAP8[$5 | 0] = $7;
         HEAP32[$44 >> 2] = $11;
         HEAP32[$43 >> 2] = HEAP32[$6 + (($1 < $14 ? ($14 < $15 ? 2 : 1) : ($1 < $15) << 1) << 2) >> 2];
         HEAP8[$22 | 0] = !($0 >= Math_fround(-2.0000000949949026e-03)) & HEAPU8[$5 | 0] != 0;
        }
        $9 = 1;
        $6 = $13 & 1;
        $13 = 0;
        if ($6) {
         continue
        }
        break;
       };
       break block29;
      }
      $6 = Math_imul($16, 3);
      $3 = 0;
      $5 = HEAP32[280];
      while (1) {
       HEAP32[($4 + 32 | 0) + $3 >> 2] = 998928862;
       $3 = $3 + 4 | 0;
       if (($3 | 0) != 32) {
        continue
       }
       break;
      };
      $39 = 0;
      $13 = $5 + ($6 << 2) | 0;
      $0 = Math_fround(Math_fround(HEAPF32[$13 + 4 >> 2] * Math_fround(20.0)) + Math_fround(-.5));
      $1 = Math_fround(Math_fround(HEAPF32[$13 >> 2] * Math_fround(20.0)) + Math_fround(-.5));
      $6 = HEAP32[315];
      $5 = HEAP32[316];
      $7 = HEAP32[317];
      $8 = HEAP32[318];
      $14 = Math_fround(Math_fround(HEAPF32[$13 + 8 >> 2] * Math_fround(20.0)) + Math_fround(-.5));
      block31 : {
       if (Math_fround(Math_abs($14)) < Math_fround(2147483648.0)) {
        $35 = ~~$14;
        break block31;
       }
       $35 = -2147483648;
      }
      $15 = Math_fround(Math_trunc($14));
      $10 = Math_fround(Math_trunc($0));
      $17 = Math_fround(Math_trunc($1));
      if (Math_fround(Math_abs($0)) < Math_fround(2147483648.0)) {
       $20 = ~~$0
      } else {
       $20 = -2147483648
      }
      $11 = $14 < $15;
      $12 = $0 < $10;
      $3 = $1 < $17;
      if (Math_fround(Math_abs($1)) < Math_fround(2147483648.0)) {
       $40 = ~~$1
      } else {
       $40 = -2147483648
      }
      $24 = $11 ? -1 : 0;
      $51 = $12 ? -1 : 0;
      $54 = $3 ? -1 : 0;
      $11 = 1;
      $29 = $16 << 1;
      $47 = $6 + $25 | 0;
      $48 = $5 + $25 | 0;
      $49 = $7 + $25 | 0;
      $45 = $8 + $25 | 0;
      $42 = HEAP32[297];
      $43 = HEAP32[879];
      $31 = HEAP32[319];
      $44 = HEAP32[858];
      $18 = HEAP32[884];
      $26 = HEAPU8[3540];
      $46 = HEAP32[895];
      $50 = HEAP32[894];
      $23 = HEAP32[893];
      $19 = HEAP32[892];
      $34 = HEAP32[305];
      $27 = HEAP32[302];
      $32 = HEAP32[304];
      $41 = HEAP32[897];
      $28 = HEAP32[898];
      $12 = 0;
      while (1) {
       $9 = $12 | $29;
       $37 = $9 + $28 | 0;
       block36 : {
        if (!HEAPU8[$37 | 0]) {
         break block36
        }
        $21 = $9 << 2;
        $36 = $21 + $41 | 0;
        $5 = HEAP32[$36 >> 2];
        if (($5 | 0) == -1) {
         break block36
        }
        $7 = 0;
        $1 = Math_fround(9.0);
        while (1) {
         block38 : {
          $6 = $32 + ($5 << 2) | 0;
          $8 = HEAP32[$6 >> 2];
          $52 = HEAP32[$6 + 4 >> 2];
          if ($8 >>> 0 >= $52 >>> 0) {
           $6 = $5;
           break block38;
          }
          $0 = HEAPF32[$13 + 8 >> 2];
          $14 = HEAPF32[$13 + 4 >> 2];
          $15 = HEAPF32[$13 >> 2];
          $6 = $5;
          while (1) {
           $55 = $27 + Math_imul(HEAP32[$34 + ($8 << 2) >> 2], 12) | 0;
           $3 = 0;
           while (1) {
            $38 = HEAP32[$3 + $55 >> 2];
            $22 = $19 + Math_imul($38, 12) | 0;
            $10 = Math_fround($14 - HEAPF32[$22 + 4 >> 2]);
            $17 = Math_fround($10 * $10);
            $10 = Math_fround($15 - HEAPF32[$22 >> 2]);
            $17 = Math_fround($17 + Math_fround($10 * $10));
            $10 = Math_fround($0 - HEAPF32[$22 + 8 >> 2]);
            $10 = Math_fround($17 + Math_fround($10 * $10));
            $22 = $10 < $1;
            $1 = $22 ? $10 : $1;
            $6 = $22 ? $38 : $6;
            $3 = $3 + 4 | 0;
            if (($3 | 0) != 12) {
             continue
            }
            break;
           };
           $8 = $8 + 1 | 0;
           if (($52 | 0) != ($8 | 0)) {
            continue
           }
           break;
          };
          if (($5 | 0) == ($6 | 0)) {
           break block38
          }
          $8 = $7 >>> 0 < 5;
          $5 = $6;
          $7 = $7 + 1 | 0;
          if ($8) {
           continue
          }
         }
         break;
        };
        $8 = 0;
        HEAP32[$4 + 104 >> 2] = HEAP32[258];
        $5 = HEAP32[257];
        HEAP32[$4 + 96 >> 2] = HEAP32[256];
        HEAP32[$4 + 100 >> 2] = $5;
        $6 = $32 + ($6 << 2) | 0;
        $7 = HEAP32[$6 + 4 >> 2];
        $5 = HEAP32[$6 >> 2];
        block40 : {
         if ($7 >>> 0 <= $5 >>> 0) {
          $0 = Math_fround(9.0);
          $14 = Math_fround(1.0);
          $17 = Math_fround(0.0);
          $15 = Math_fround(0.0);
          $7 = 0;
          break block40;
         }
         $6 = $7 - $5 | 0;
         $3 = $34 + ($5 << 2) | 0;
         $14 = Math_fround(1.0);
         $7 = 0;
         $0 = Math_fround(9.0);
         $17 = Math_fround(0.0);
         $15 = Math_fround(0.0);
         while (1) {
          $5 = HEAP32[$3 >> 2];
          $22 = $27 + Math_imul($5, 12) | 0;
          $1 = near3($13, $19 + Math_imul(HEAP32[$22 >> 2], 12) | 0, $19 + Math_imul(HEAP32[$22 + 4 >> 2], 12) | 0, $19 + Math_imul(HEAP32[$22 + 8 >> 2], 12) | 0, $4 + 80 | 0);
          if (!($1 >= $0)) {
           $17 = HEAPF32[$4 + 88 >> 2];
           $15 = HEAPF32[$4 + 84 >> 2];
           $14 = HEAPF32[$4 + 80 >> 2];
           $7 = $5;
           $0 = $1;
          }
          $3 = $3 + 4 | 0;
          $6 = $6 - 1 | 0;
          if ($6) {
           continue
          }
          break;
         };
         HEAPF32[$4 + 104 >> 2] = $17;
         HEAPF32[$4 + 100 >> 2] = $15;
        }
        HEAPF32[$4 + 96 >> 2] = $14;
        HEAP32[$4 + 8 >> 2] = 0;
        HEAP32[$4 >> 2] = 0;
        HEAP32[$4 + 4 >> 2] = 0;
        HEAP32[$4 + 152 >> 2] = 0;
        HEAP32[$4 + 144 >> 2] = 0;
        HEAP32[$4 + 148 >> 2] = 0;
        HEAP32[$4 + 136 >> 2] = 0;
        HEAP32[$4 + 128 >> 2] = 0;
        HEAP32[$4 + 132 >> 2] = 0;
        HEAP32[$4 + 120 >> 2] = 0;
        HEAP32[$4 + 112 >> 2] = 0;
        HEAP32[$4 + 116 >> 2] = 0;
        $6 = $27 + Math_imul($7, 12) | 0;
        while (1) {
         $3 = $8 << 2;
         $5 = Math_imul(HEAP32[$3 + $6 >> 2], 12);
         $22 = $5 + $19 | 0;
         $52 = $5 + $23 | 0;
         $55 = $5 + $50 | 0;
         $5 = $5 + $46 | 0;
         $1 = HEAPF32[$3 + ($4 + 96 | 0) >> 2];
         $3 = -12;
         while (1) {
          $38 = ($3 + $4 | 0) + 12 | 0;
          HEAPF32[$38 >> 2] = HEAPF32[$38 >> 2] + Math_fround(HEAPF32[($3 + $22 | 0) + 12 >> 2] * $1);
          $38 = ($4 + $3 | 0) + 156 | 0;
          HEAPF32[$38 >> 2] = HEAPF32[$38 >> 2] + Math_fround(HEAPF32[($3 + $52 | 0) + 12 >> 2] * $1);
          $38 = ($4 + $3 | 0) + 140 | 0;
          HEAPF32[$38 >> 2] = HEAPF32[$38 >> 2] + Math_fround(HEAPF32[($3 + $55 | 0) + 12 >> 2] * $1);
          $38 = ($4 + $3 | 0) + 124 | 0;
          HEAPF32[$38 >> 2] = HEAPF32[$38 >> 2] + Math_fround(HEAPF32[($3 + $5 | 0) + 12 >> 2] * $1);
          $3 = $3 + 4 | 0;
          if ($3) {
           continue
          }
          break;
         };
         $8 = $8 + 1 | 0;
         if (($8 | 0) != 3) {
          continue
         }
         break;
        };
        $5 = Math_imul($12, 12);
        $8 = $5 + $47 | 0;
        $12 = $5 + $48 | 0;
        $22 = $5 + $49 | 0;
        $5 = $5 + $45 | 0;
        $3 = -12;
        while (1) {
         HEAPF32[($3 + $8 | 0) + 12 >> 2] = HEAPF32[($3 + $4 | 0) + 12 >> 2];
         HEAPF32[($3 + $12 | 0) + 12 >> 2] = HEAPF32[($4 + $3 | 0) + 156 >> 2];
         HEAPF32[($3 + $22 | 0) + 12 >> 2] = HEAPF32[($4 + $3 | 0) + 140 >> 2];
         HEAPF32[($3 + $5 | 0) + 12 >> 2] = HEAPF32[($4 + $3 | 0) + 124 >> 2];
         $3 = $3 + 4 | 0;
         if ($3) {
          continue
         }
         break;
        };
        $1 = Math_fround(Math_fround(Math_fround(HEAPF32[$4 + 132 >> 2] * Math_fround(HEAPF32[$13 + 4 >> 2] - HEAPF32[$4 + 4 >> 2])) + Math_fround(HEAPF32[$4 + 128 >> 2] * Math_fround(HEAPF32[$13 >> 2] - HEAPF32[$4 >> 2]))) + Math_fround(HEAPF32[$4 + 136 >> 2] * Math_fround(HEAPF32[$13 + 8 >> 2] - HEAPF32[$4 + 8 >> 2])));
        $10 = Math_fround(0.0);
        $5 = $21 + $44 | 0;
        if ($26 & 1) {
         $10 = Math_fround(Math_fround(Math_fround(HEAPF32[$18 + (HEAP32[$6 + 4 >> 2] << 2) >> 2] * $15) + Math_fround(HEAPF32[$18 + (HEAP32[$6 >> 2] << 2) >> 2] * $14)) + Math_fround(HEAPF32[$18 + (HEAP32[$6 + 8 >> 2] << 2) >> 2] * $17))
        }
        HEAPF32[$5 >> 2] = $10;
        $5 = $9 + $31 | 0;
        $10 = $0;
        $0 = Math_fround($1 * $1);
        HEAP8[$5 | 0] = Math_fround($10 - $0) < Math_fround($0 + Math_fround(3.9999998989515007e-04)) & $1 > Math_fround(-.14000000059604645);
        HEAP32[$21 + $43 >> 2] = $7;
        $7 = $14 < $15;
        HEAP32[$36 >> 2] = HEAP32[$6 + ((($7 ? $15 : $14) < $17 ? 2 : $7) << 2) >> 2];
        HEAP8[$37 | 0] = !($1 >= Math_fround(-2.0000000949949026e-03)) & HEAPU8[$5 | 0] != 0;
        $39 = 1 << HEAPU8[$42 + HEAP32[$36 >> 2] | 0] | $39;
       }
       $12 = 1;
       $6 = $11 & 1;
       $11 = 0;
       if ($6) {
        continue
       }
       break;
      };
      $6 = $20 + $51 | 0;
      $3 = 0;
      $9 = 1;
      while (1) {
       $5 = $3 | $29;
       if (!HEAPU8[$5 + $28 | 0]) {
        HEAP8[$5 + $31 | 0] = 0;
        HEAP32[$41 + ($5 << 2) >> 2] = -1;
       }
       $3 = 1;
       $5 = $9 & 1;
       $9 = 0;
       if ($5) {
        continue
       }
       break;
      };
      $5 = $29 + $28 | 0;
      if (!(HEAPU8[$5 + 1 | 0] ? !HEAPU8[$5 | 0] : 1)) {
       break block29
      }
      $5 = $24 + $35 | 0;
      $35 = HEAP32[325];
      $21 = HEAP32[324];
      $40 = $40 + $54 | 0;
      $12 = $40;
      while (1) {
       $36 = Math_imul($12, 13405);
       $11 = $6;
       while (1) {
        $22 = $36 ^ Math_imul($11, 159);
        $8 = $5;
        while (1) {
         $7 = $21 + ((($22 ^ Math_imul($8, 16311)) & 16383) << 2) | 0;
         $9 = HEAP32[$7 + 4 >> 2];
         $3 = HEAP32[$7 >> 2];
         if ($9 >>> 0 > $3 >>> 0) {
          $7 = $9 - $3 | 0;
          $3 = $35 + ($3 << 2) | 0;
          $1 = HEAPF32[$13 + 8 >> 2];
          $14 = HEAPF32[$13 + 4 >> 2];
          $15 = HEAPF32[$13 >> 2];
          while (1) {
           $9 = HEAP32[$3 >> 2];
           $20 = $19 + Math_imul($9, 12) | 0;
           $0 = Math_fround($14 - HEAPF32[$20 + 4 >> 2]);
           $10 = Math_fround($0 * $0);
           $0 = Math_fround($15 - HEAPF32[$20 >> 2]);
           $10 = Math_fround($10 + Math_fround($0 * $0));
           $0 = Math_fround($1 - HEAPF32[$20 + 8 >> 2]);
           $0 = Math_fround($10 + Math_fround($0 * $0));
           $24 = HEAPU8[$9 + $42 | 0] << 2;
           $51 = $24 + ($4 + 32 | 0) | 0;
           if (!($0 >= HEAPF32[$51 >> 2])) {
            HEAPF32[$51 >> 2] = $0;
            HEAP32[$4 + $24 >> 2] = $9;
           }
           $3 = $3 + 4 | 0;
           $7 = $7 - 1 | 0;
           if ($7) {
            continue
           }
           break;
          };
         }
         $7 = ($5 | 0) < ($8 | 0);
         $8 = $8 + 1 | 0;
         if (!$7) {
          continue
         }
         break;
        };
        $7 = ($6 | 0) < ($11 | 0);
        $11 = $11 + 1 | 0;
        if (!$7) {
         continue
        }
        break;
       };
       $7 = ($12 | 0) <= ($40 | 0);
       $12 = $12 + 1 | 0;
       if ($7) {
        continue
       }
       break;
      };
      $7 = 0;
      $12 = 1;
      while (1) {
       $20 = $7 | $29;
       $35 = $20 + $28 | 0;
       if (!HEAPU8[$35 | 0]) {
        $9 = 0;
        $1 = Math_fround(.004224999807775021);
        $6 = 8;
        $3 = $4 + 32 | 0;
        while (1) {
         $0 = HEAPF32[$3 >> 2];
         if (!($0 >= $1)) {
          $5 = $39 >>> $9 & 1;
          $6 = $5 ? $6 : $9;
          $1 = $5 ? $1 : $0;
         }
         $3 = $3 + 4 | 0;
         $9 = $9 + 1 | 0;
         if (($9 | 0) != 8) {
          continue
         }
         break;
        };
        if (($6 | 0) == 8) {
         break block29
        }
        $6 = $6 << 2;
        HEAP32[$6 + ($4 + 32 | 0) >> 2] = 998928862;
        $6 = HEAP32[$4 + $6 >> 2];
        $8 = 0;
        HEAP32[$4 + 88 >> 2] = HEAP32[258];
        $5 = HEAP32[257];
        HEAP32[$4 + 80 >> 2] = HEAP32[256];
        HEAP32[$4 + 84 >> 2] = $5;
        $6 = $32 + ($6 << 2) | 0;
        $11 = HEAP32[$6 + 4 >> 2];
        $5 = HEAP32[$6 >> 2];
        block51 : {
         if ($11 >>> 0 <= $5 >>> 0) {
          $0 = Math_fround(9.0);
          $14 = Math_fround(1.0);
          $17 = Math_fround(0.0);
          $15 = Math_fround(0.0);
          $5 = 0;
          break block51;
         }
         $6 = $11 - $5 | 0;
         $3 = $34 + ($5 << 2) | 0;
         $14 = Math_fround(1.0);
         $5 = 0;
         $0 = Math_fround(9.0);
         $17 = Math_fround(0.0);
         $15 = Math_fround(0.0);
         while (1) {
          $11 = HEAP32[$3 >> 2];
          $9 = $27 + Math_imul($11, 12) | 0;
          $1 = near3($13, $19 + Math_imul(HEAP32[$9 >> 2], 12) | 0, $19 + Math_imul(HEAP32[$9 + 4 >> 2], 12) | 0, $19 + Math_imul(HEAP32[$9 + 8 >> 2], 12) | 0, $4 + 68 | 0);
          if (!($1 >= $0)) {
           $17 = HEAPF32[$4 + 76 >> 2];
           $15 = HEAPF32[$4 + 72 >> 2];
           $14 = HEAPF32[$4 + 68 >> 2];
           $5 = $11;
           $0 = $1;
          }
          $3 = $3 + 4 | 0;
          $6 = $6 - 1 | 0;
          if ($6) {
           continue
          }
          break;
         };
         HEAPF32[$4 + 88 >> 2] = $17;
         HEAPF32[$4 + 84 >> 2] = $15;
        }
        HEAPF32[$4 + 80 >> 2] = $14;
        HEAP32[$4 + 152 >> 2] = 0;
        HEAP32[$4 + 144 >> 2] = 0;
        HEAP32[$4 + 148 >> 2] = 0;
        HEAP32[$4 + 136 >> 2] = 0;
        HEAP32[$4 + 128 >> 2] = 0;
        HEAP32[$4 + 132 >> 2] = 0;
        HEAP32[$4 + 120 >> 2] = 0;
        HEAP32[$4 + 112 >> 2] = 0;
        HEAP32[$4 + 116 >> 2] = 0;
        HEAP32[$4 + 104 >> 2] = 0;
        HEAP32[$4 + 96 >> 2] = 0;
        HEAP32[$4 + 100 >> 2] = 0;
        $11 = $27 + Math_imul($5, 12) | 0;
        while (1) {
         $3 = $8 << 2;
         $6 = Math_imul(HEAP32[$3 + $11 >> 2], 12);
         $9 = $6 + $19 | 0;
         $40 = $6 + $23 | 0;
         $42 = $6 + $50 | 0;
         $6 = $6 + $46 | 0;
         $1 = HEAPF32[$3 + ($4 + 80 | 0) >> 2];
         $3 = -12;
         while (1) {
          $21 = ($4 + $3 | 0) + 156 | 0;
          HEAPF32[$21 >> 2] = HEAPF32[$21 >> 2] + Math_fround(HEAPF32[($3 + $9 | 0) + 12 >> 2] * $1);
          $21 = ($4 + $3 | 0) + 140 | 0;
          HEAPF32[$21 >> 2] = HEAPF32[$21 >> 2] + Math_fround(HEAPF32[($3 + $40 | 0) + 12 >> 2] * $1);
          $21 = ($4 + $3 | 0) + 124 | 0;
          HEAPF32[$21 >> 2] = HEAPF32[$21 >> 2] + Math_fround(HEAPF32[($3 + $42 | 0) + 12 >> 2] * $1);
          $21 = ($4 + $3 | 0) + 108 | 0;
          HEAPF32[$21 >> 2] = HEAPF32[$21 >> 2] + Math_fround(HEAPF32[($3 + $6 | 0) + 12 >> 2] * $1);
          $3 = $3 + 4 | 0;
          if ($3) {
           continue
          }
          break;
         };
         $8 = $8 + 1 | 0;
         if (($8 | 0) != 3) {
          continue
         }
         break;
        };
        $6 = Math_imul($7, 12);
        $7 = $6 + $47 | 0;
        $8 = $6 + $48 | 0;
        $9 = $6 + $49 | 0;
        $6 = $6 + $45 | 0;
        $3 = -12;
        while (1) {
         HEAPF32[($3 + $7 | 0) + 12 >> 2] = HEAPF32[($4 + $3 | 0) + 156 >> 2];
         HEAPF32[($3 + $8 | 0) + 12 >> 2] = HEAPF32[($4 + $3 | 0) + 140 >> 2];
         HEAPF32[($3 + $9 | 0) + 12 >> 2] = HEAPF32[($4 + $3 | 0) + 124 >> 2];
         HEAPF32[($3 + $6 | 0) + 12 >> 2] = HEAPF32[($4 + $3 | 0) + 108 >> 2];
         $3 = $3 + 4 | 0;
         if ($3) {
          continue
         }
         break;
        };
        $1 = Math_fround(Math_fround(Math_fround(HEAPF32[$4 + 116 >> 2] * Math_fround(HEAPF32[$13 + 4 >> 2] - HEAPF32[$4 + 148 >> 2])) + Math_fround(HEAPF32[$4 + 112 >> 2] * Math_fround(HEAPF32[$13 >> 2] - HEAPF32[$4 + 144 >> 2]))) + Math_fround(HEAPF32[$4 + 120 >> 2] * Math_fround(HEAPF32[$13 + 8 >> 2] - HEAPF32[$4 + 152 >> 2])));
        $10 = Math_fround(0.0);
        $7 = $20 << 2;
        $6 = $7 + $44 | 0;
        if ($26 & 1) {
         $10 = Math_fround(Math_fround(Math_fround(HEAPF32[$18 + (HEAP32[$11 + 4 >> 2] << 2) >> 2] * $15) + Math_fround(HEAPF32[$18 + (HEAP32[$11 >> 2] << 2) >> 2] * $14)) + Math_fround(HEAPF32[$18 + (HEAP32[$11 + 8 >> 2] << 2) >> 2] * $17))
        }
        HEAPF32[$6 >> 2] = $10;
        $8 = $20 + $31 | 0;
        if ($1 <= Math_fround(-.05000000074505806)) {
         $6 = 0
        } else {
         $10 = $0;
         $0 = Math_fround($1 * $1);
         $6 = Math_fround($10 - $0) < Math_fround(Math_fround($0 * Math_fround(.25)) + Math_fround(3.9999998989515007e-04));
        }
        HEAP8[$8 | 0] = $6;
        HEAP32[$7 + $43 >> 2] = $5;
        $6 = $14 < $15;
        HEAP32[$7 + $41 >> 2] = HEAP32[$11 + ((($6 ? $15 : $14) < $17 ? 2 : $6) << 2) >> 2];
        HEAP8[$35 | 0] = !($1 >= Math_fround(-2.0000000949949026e-03)) & HEAPU8[$8 | 0] != 0;
       }
       $7 = 1;
       $6 = $12;
       $12 = 0;
       if ($6) {
        continue
       }
       break;
      };
     }
     $25 = $25 + 24 | 0;
     $16 = $16 + 1 | 0;
     if ($33 >>> 0 > $16 >>> 0) {
      continue
     }
     break;
    };
    $13 = 0;
    $6 = HEAP32[306];
    $10 = HEAPF32[335];
    $14 = Math_fround($10 * $10);
    while (1) {
     if (!HEAPU8[$6 + $13 | 0]) {
      $13 = $13 + 1 | 0;
      if (($13 | 0) != ($33 | 0)) {
       continue
      }
      break block11;
     }
     break;
    };
    fill(HEAP32[280], $13, Math_fround(.05299999937415123));
    if ($13) {
     memset(HEAP32[321], 0, $13)
    }
    $33 = HEAP32[261];
    if ($33 >>> 0 <= $13 >>> 0) {
     break block11
    }
    $20 = HEAP32[320];
    $18 = HEAP32[325];
    $27 = HEAP32[324];
    $29 = HEAP32[321];
    $25 = HEAP32[280];
    while (1) {
     $9 = $25 + Math_imul($13, 12) | 0;
     $15 = HEAPF32[$9 >> 2];
     $1 = HEAPF32[$9 + 4 >> 2];
     $0 = HEAPF32[$9 + 8 >> 2];
     $28 = $13 + $29 | 0;
     HEAP8[$28 | 0] = 0;
     $0 = Math_fround(Math_fround($0 * Math_fround(18.8679256439209)) + Math_fround(-.5));
     block59 : {
      if (Math_fround(Math_abs($0)) < Math_fround(2147483648.0)) {
       $3 = ~~$0;
       break block59;
      }
      $3 = -2147483648;
     }
     $17 = Math_fround(Math_trunc($0));
     $1 = Math_fround(Math_fround($1 * Math_fround(18.8679256439209)) + Math_fround(-.5));
     $30 = Math_fround(Math_trunc($1));
     if (Math_fround(Math_abs($1)) < Math_fround(2147483648.0)) {
      $6 = ~~$1
     } else {
      $6 = -2147483648
     }
     $5 = $0 < $17;
     $7 = $1 < $30;
     $0 = Math_fround(Math_fround($15 * Math_fround(18.8679256439209)) + Math_fround(-.5));
     $11 = Math_fround(Math_trunc($0)) > $0;
     if (Math_fround(Math_abs($0)) < Math_fround(2147483648.0)) {
      $8 = ~~$0
     } else {
      $8 = -2147483648
     }
     $12 = $3 - $5 | 0;
     $6 = $6 - $7 | 0;
     $39 = $20 + ($13 << 2) | 0;
     $0 = Math_fround(6.760000251233578e-04);
     $31 = $8 - $11 | 0;
     $8 = $31;
     while (1) {
      $34 = Math_imul($8, 13405);
      $11 = $6;
      while (1) {
       $32 = $34 ^ Math_imul($11, 159);
       $5 = $12;
       while (1) {
        $3 = $27 + ((($32 ^ Math_imul($5, 16311)) & 16383) << 2) | 0;
        $7 = HEAP32[$3 >> 2];
        $41 = $3 + 4 | 0;
        $16 = HEAP32[$41 >> 2];
        if ($7 >>> 0 < $16 >>> 0) {
         $3 = $18 + ($7 << 2) | 0;
         while (1) {
          $35 = HEAP32[$3 >> 2];
          $19 = $25 + Math_imul($35, 12) | 0;
          $1 = Math_fround(HEAPF32[$9 + 4 >> 2] - HEAPF32[$19 + 4 >> 2]);
          $15 = Math_fround($1 * $1);
          $1 = Math_fround(HEAPF32[$9 >> 2] - HEAPF32[$19 >> 2]);
          $15 = Math_fround($15 + Math_fround($1 * $1));
          $1 = Math_fround(HEAPF32[$9 + 8 >> 2] - HEAPF32[$19 + 8 >> 2]);
          $1 = Math_fround($15 + Math_fround($1 * $1));
          if (!($1 >= $0)) {
           HEAP32[$39 >> 2] = $35;
           HEAP8[$28 | 0] = 1;
           $16 = HEAP32[$41 >> 2];
           $0 = $1;
          }
          $3 = $3 + 4 | 0;
          $7 = $7 + 1 | 0;
          if ($16 >>> 0 > $7 >>> 0) {
           continue
          }
          break;
         };
        }
        $7 = ($5 | 0) > ($12 | 0);
        $5 = $5 + 1 | 0;
        if (!$7) {
         continue
        }
        break;
       };
       $5 = ($6 | 0) < ($11 | 0);
       $11 = $11 + 1 | 0;
       if (!$5) {
        continue
       }
       break;
      };
      $5 = ($8 | 0) > ($31 | 0);
      $8 = $8 + 1 | 0;
      if (!$5) {
       continue
      }
      break;
     };
     $13 = $13 + 1 | 0;
     if (($33 | 0) != ($13 | 0)) {
      continue
     }
     break;
    };
   }
   if (!($10 > Math_fround(0.0))) {
    HEAP32[900] = 0
   }
   if (!(HEAP8[3596] & 1) & ($2 | 0) == 1 | $10 <= Math_fround(0.0)) {
    break block4
   }
   $9 = 0;
   HEAP32[900] = 0;
   if (!HEAPU8[3656]) {
    $5 = -13;
    $13 = -1;
    while (1) {
     $7 = $5;
     $16 = -1;
     while (1) {
      $3 = 0;
      while (1) {
       if (($3 + $7 | 0) > 0) {
        $2 = Math_imul($9, 3);
        HEAP8[$2 + 3618 | 0] = $3 - 1;
        HEAP8[$2 + 3617 | 0] = $16;
        HEAP8[$2 + 3616 | 0] = $13;
        $9 = $9 + 1 | 0;
       }
       $3 = $3 + 1 | 0;
       if (($3 | 0) != 3) {
        continue
       }
       break;
      };
      $7 = $7 + 3 | 0;
      $16 = $16 + 1 | 0;
      if (($16 | 0) != 2) {
       continue
      }
      break;
     };
     $5 = $5 + 9 | 0;
     $13 = $13 + 1 | 0;
     if (($13 | 0) != 2) {
      continue
     }
     break;
    };
    HEAP8[3656] = 1;
   }
   fill(HEAP32[280], $33, Math_fround(.014600000344216824));
   $27 = HEAP32[261];
   if (!$27) {
    break block4
   }
   $1 = Math_fround($14 * Math_fround(3.200000047683716));
   $14 = Math_fround($14 * Math_fround(4.5));
   $25 = HEAP32[323];
   $2 = HEAP32[293];
   $19 = HEAP32[322];
   $5 = HEAP32[306];
   $20 = HEAP32[325];
   $33 = HEAP32[324];
   $12 = HEAP32[280];
   $8 = HEAP32[900];
   $11 = 0;
   while (1) {
    $13 = Math_imul($11, 12);
    $3 = $13 + $12 | 0;
    $15 = HEAPF32[$3 >> 2];
    $0 = Math_fround($15 * Math_fround(68.49314880371094));
    $7 = Math_fround(Math_trunc($0)) > $0;
    if (Math_fround(Math_abs($0)) < Math_fround(2147483648.0)) {
     $6 = ~~$0
    } else {
     $6 = -2147483648
    }
    $29 = $6 - $7 | 0;
    $6 = Math_imul($29, 13405);
    $10 = HEAPF32[$3 + 4 >> 2];
    $0 = Math_fround($10 * Math_fround(68.49314880371094));
    $9 = Math_fround(Math_trunc($0)) > $0;
    if (Math_fround(Math_abs($0)) < Math_fround(2147483648.0)) {
     $7 = ~~$0
    } else {
     $7 = -2147483648
    }
    $28 = $7 - $9 | 0;
    $7 = $6 ^ Math_imul($28, 159);
    $17 = HEAPF32[$3 + 8 >> 2];
    $0 = Math_fround($17 * Math_fround(68.49314880371094));
    $3 = Math_fround(Math_trunc($0)) > $0;
    if (Math_fround(Math_abs($0)) < Math_fround(2147483648.0)) {
     $6 = ~~$0
    } else {
     $6 = -2147483648
    }
    $39 = $6 - $3 | 0;
    $6 = $33 + ((($7 ^ Math_imul($39, 16311)) & 16383) << 2) | 0;
    $9 = HEAP32[$6 >> 2];
    $31 = $6 + 4 | 0;
    $16 = HEAP32[$31 >> 2];
    if ($16 >>> 0 > $9 >>> 0) {
     $34 = $5 + $11 | 0;
     $3 = $20 + ($9 << 2) | 0;
     $6 = $2 + $13 | 0;
     while (1) {
      $7 = HEAP32[$3 >> 2];
      block77 : {
       if ($7 >>> 0 <= $11 >>> 0) {
        break block77
       }
       $32 = Math_imul($7, 12);
       $18 = $32 + $12 | 0;
       $0 = Math_fround($10 - HEAPF32[$18 + 4 >> 2]);
       $30 = Math_fround($0 * $0);
       $0 = Math_fround($15 - HEAPF32[$18 >> 2]);
       $30 = Math_fround($30 + Math_fround($0 * $0));
       $0 = Math_fround($17 - HEAPF32[$18 + 8 >> 2]);
       if (HEAPU8[$5 + $7 | 0] != HEAPU8[$34 | 0] | $1 <= Math_fround($30 + Math_fround($0 * $0)) | $8 >>> 0 >= $19 >>> 0) {
        break block77
       }
       $18 = $2 + $32 | 0;
       $0 = Math_fround(HEAPF32[$6 + 4 >> 2] - HEAPF32[$18 + 4 >> 2]);
       $30 = Math_fround($0 * $0);
       $0 = Math_fround(HEAPF32[$6 >> 2] - HEAPF32[$18 >> 2]);
       $30 = Math_fround($30 + Math_fround($0 * $0));
       $0 = Math_fround(HEAPF32[$6 + 8 >> 2] - HEAPF32[$18 + 8 >> 2]);
       if ($14 >= Math_fround($30 + Math_fround($0 * $0))) {
        break block77
       }
       $16 = $25 + ($8 << 3) | 0;
       HEAP32[$16 >> 2] = $11;
       HEAP32[$16 + 4 >> 2] = $7;
       $8 = $8 + 1 | 0;
       HEAP32[900] = $8;
       $16 = HEAP32[$31 >> 2];
      }
      $3 = $3 + 4 | 0;
      $9 = $9 + 1 | 0;
      if ($9 >>> 0 < $16 >>> 0) {
       continue
      }
      break;
     };
    }
    $31 = $5 + $11 | 0;
    $7 = $2 + $13 | 0;
    $9 = 0;
    while (1) {
     $6 = Math_imul($9, 3);
     $3 = $33 + (((Math_imul($28 + HEAP8[$6 + 3617 | 0] | 0, 159) ^ Math_imul($29 + HEAP8[$6 + 3616 | 0] | 0, 13405) ^ Math_imul($39 + HEAP8[$6 + 3618 | 0] | 0, 16311)) & 16383) << 2) | 0;
     $6 = HEAP32[$3 >> 2];
     $34 = $3 + 4 | 0;
     $13 = HEAP32[$34 >> 2];
     if ($6 >>> 0 < $13 >>> 0) {
      $3 = $20 + ($6 << 2) | 0;
      while (1) {
       $16 = HEAP32[$3 >> 2];
       $32 = Math_imul($16, 12);
       $18 = $32 + $12 | 0;
       $0 = Math_fround($10 - HEAPF32[$18 + 4 >> 2]);
       $30 = Math_fround($0 * $0);
       $0 = Math_fround($15 - HEAPF32[$18 >> 2]);
       $30 = Math_fround($30 + Math_fround($0 * $0));
       $0 = Math_fround($17 - HEAPF32[$18 + 8 >> 2]);
       block79 : {
        if ($1 <= Math_fround($30 + Math_fround($0 * $0)) | HEAPU8[$5 + $16 | 0] != HEAPU8[$31 | 0] | $8 >>> 0 >= $19 >>> 0) {
         break block79
        }
        $18 = $2 + $32 | 0;
        $0 = Math_fround(HEAPF32[$7 + 4 >> 2] - HEAPF32[$18 + 4 >> 2]);
        $30 = Math_fround($0 * $0);
        $0 = Math_fround(HEAPF32[$7 >> 2] - HEAPF32[$18 >> 2]);
        $30 = Math_fround($30 + Math_fround($0 * $0));
        $0 = Math_fround(HEAPF32[$7 + 8 >> 2] - HEAPF32[$18 + 8 >> 2]);
        if ($14 >= Math_fround($30 + Math_fround($0 * $0))) {
         break block79
        }
        $13 = $25 + ($8 << 3) | 0;
        HEAP32[$13 >> 2] = $11;
        HEAP32[$13 + 4 >> 2] = $16;
        $8 = $8 + 1 | 0;
        HEAP32[900] = $8;
        $13 = HEAP32[$34 >> 2];
       }
       $3 = $3 + 4 | 0;
       $6 = $6 + 1 | 0;
       if ($13 >>> 0 > $6 >>> 0) {
        continue
       }
       break;
      };
     }
     $9 = $9 + 1 | 0;
     if (($9 | 0) != 13) {
      continue
     }
     break;
    };
    $11 = $11 + 1 | 0;
    if (($27 | 0) != ($11 | 0)) {
     continue
    }
    break;
   };
  }
  __stack_pointer = $4 + 160 | 0;
 }
 
 function pins($0) {
  var $1 = 0, $2 = Math_fround(0), $3 = 0, $4 = Math_fround(0), $5 = Math_fround(0), $6 = 0, $7 = 0, $8 = Math_fround(0), $9 = 0, $10 = Math_fround(0), $11 = Math_fround(0), $12 = 0, $13 = 0, $14 = 0, $15 = Math_fround(0), $16 = Math_fround(0), $17 = 0, $18 = 0, $19 = 0, $20 = 0, $21 = 0, $22 = 0, $23 = 0, $24 = 0, $25 = 0, $26 = 0, $27 = 0, $28 = 0, $29 = 0, $30 = 0, $31 = Math_fround(0), $32 = 0, $33 = Math_fround(0);
  $3 = __stack_pointer - 48 | 0;
  $13 = HEAP32[267];
  if ($13) {
   $14 = HEAP32[280];
   $19 = $14 + 4 | 0;
   $20 = HEAP32[281];
   $21 = HEAP32[301];
   $22 = HEAP32[300];
   $23 = HEAP32[299];
   $24 = HEAP32[298];
   $25 = HEAP32[302];
   $26 = HEAP32[314];
   $27 = HEAP32[313];
   $28 = HEAP32[312];
   $29 = HEAP32[311];
   $30 = HEAP32[310];
   while (1) {
    $1 = $9 << 2;
    $4 = HEAPF32[$1 + $29 >> 2];
    block1 : {
     if ($4 <= Math_fround(0.0)) {
      break block1
     }
     $6 = ($9 << 3) + $27 | 0;
     $15 = HEAPF32[$6 >> 2];
     $16 = HEAPF32[$6 + 4 >> 2];
     $31 = Math_fround(Math_fround(1.0) - Math_fround($15 + $16));
     $32 = Math_imul(HEAP32[$1 + $28 >> 2], 12) + $25 | 0;
     $17 = HEAP32[$1 + $30 >> 2];
     $18 = Math_imul($17, 12);
     $12 = $18 + $14 | 0;
     $33 = HEAPF32[Math_imul($9, 24) + $26 >> 2];
     $5 = Math_fround(0.0);
     $6 = 0;
     while (1) {
      HEAPF32[$3 + 20 >> 2] = $16;
      HEAPF32[$3 + 16 >> 2] = $15;
      HEAPF32[$3 + 12 >> 2] = $31;
      $1 = 0;
      $2 = Math_fround(0.0);
      $8 = Math_fround(0.0);
      while (1) {
       $7 = Math_imul(HEAP32[$1 + $32 >> 2], 3) + $6 << 2;
       $10 = HEAPF32[$7 + $22 >> 2];
       $11 = Math_fround(Math_fround(Math_fround(HEAPF32[$7 + $21 >> 2] - $10) * $0) + $10);
       $10 = HEAPF32[($3 + 12 | 0) + $1 >> 2];
       $2 = Math_fround(Math_fround($11 * $10) + $2);
       $11 = HEAPF32[$7 + $24 >> 2];
       $8 = Math_fround(Math_fround(Math_fround(Math_fround(Math_fround(HEAPF32[$7 + $23 >> 2] - $11) * $0) + $11) * $10) + $8);
       $1 = $1 + 4 | 0;
       if (($1 | 0) != 12) {
        continue
       }
       break;
      };
      $1 = $6 << 2;
      HEAPF32[$1 + ($3 + 24 | 0) >> 2] = $2;
      $2 = Math_fround(Math_fround(Math_fround($2 * $33) + $8) - HEAPF32[$1 + $12 >> 2]);
      HEAPF32[$1 + ($3 + 36 | 0) >> 2] = $2;
      $5 = Math_fround(Math_fround($2 * $2) + $5);
      $6 = $6 + 1 | 0;
      if (($6 | 0) != 3) {
       continue
      }
      break;
     };
     block2 : {
      if (!($4 < Math_fround(.04500000178813934))) {
       break block2
      }
      $2 = HEAPF32[$3 + 40 >> 2];
      block3 : {
       if ($4 <= Math_fround(.001500000013038516)) {
        break block3
       }
       $8 = Math_fround(Math_fround(Math_fround(Math_fround(Math_min($4, Math_fround(.026000000536441803))) * Math_fround(.25)) + Math_fround(-.012500000186264515)) - Math_fround(Math_fround(Math_fround(HEAPF32[$3 + 28 >> 2] * $2) + Math_fround(HEAPF32[$3 + 24 >> 2] * HEAPF32[$3 + 36 >> 2])) + Math_fround(HEAPF32[$3 + 32 >> 2] * HEAPF32[$3 + 44 >> 2])));
       if ($8 <= Math_fround(0.0)) {
        break block3
       }
       $6 = Math_imul($17, 12) + $20 | 0;
       $5 = Math_fround(Math_min(Math_fround($8 * Math_fround(.5)), Math_fround(.006000000052154064)));
       $1 = 0;
       while (1) {
        $7 = $1 + $12 | 0;
        $2 = Math_fround(HEAPF32[($3 + 24 | 0) + $1 >> 2] * $5);
        HEAPF32[$7 >> 2] = HEAPF32[$7 >> 2] - $2;
        $7 = ($3 + 36 | 0) + $1 | 0;
        HEAPF32[$7 >> 2] = HEAPF32[$7 >> 2] + $2;
        $7 = $1 + $6 | 0;
        HEAPF32[$7 >> 2] = HEAPF32[$7 >> 2] - $2;
        $1 = $1 + 4 | 0;
        if (($1 | 0) != 12) {
         continue
        }
        break;
       };
       $2 = HEAPF32[$3 + 40 >> 2];
       $5 = HEAPF32[$3 + 36 >> 2];
       $8 = Math_fround(Math_fround($2 * $2) + Math_fround($5 * $5));
       $5 = HEAPF32[$3 + 44 >> 2];
       $5 = Math_fround($8 + Math_fround($5 * $5));
      }
      if (!($4 >= Math_fround(9.800000116229057e-04))) {
       $4 = Math_fround(Math_fround($4 * Math_fround(-220.0)) + Math_fround(.2800000011920929));
       if (Math_fround(-$4) <= $2) {
        break block1
       }
       $1 = $19 + $18 | 0;
       HEAPF32[$1 >> 2] = HEAPF32[$1 >> 2] - Math_fround(Math_min(Math_fround(-Math_fround($2 + $4)), Math_fround(.006000000052154064)));
       break block1;
      }
      $8 = Math_fround(Math_fround(.026000000536441803) - $4);
      $1 = $4 < Math_fround(.001500000013038516);
      $4 = $1 ? Math_fround(0.0) : $4;
      $2 = Math_fround(Math_sqrt($5));
      $5 = $1 ? Math_fround(.07500000298023224) : Math_fround(Math_fround(Math_fround(Math_max($8, Math_fround(0.0))) * Math_fround(1.600000023841858)) + Math_fround(.009999999776482582));
      if ($2 <= $5) {
       break block2
      }
      $4 = Math_fround(Math_max(Math_fround(Math_fround(Math_min(Math_fround(Math_fround($2 - $5) * Math_fround(.5)), Math_fround(.00800000037997961))) / $2), $4));
     }
     $1 = 0;
     while (1) {
      $6 = $1 + $12 | 0;
      HEAPF32[$6 >> 2] = HEAPF32[$6 >> 2] + Math_fround(HEAPF32[($3 + 36 | 0) + $1 >> 2] * $4);
      $1 = $1 + 4 | 0;
      if (($1 | 0) != 12) {
       continue
      }
      break;
     };
    }
    $9 = $9 + 1 | 0;
    if (($13 | 0) != ($9 | 0)) {
     continue
    }
    break;
   };
  }
 }
 
 function hangs() {
  var $0 = 0, $1 = 0, $2 = 0, $3 = Math_fround(0), $4 = 0, $5 = 0, $6 = 0, $7 = Math_fround(0), $8 = 0, $9 = 0, $10 = 0, $11 = 0, $12 = 0, $13 = 0, $14 = 0, $15 = 0, $16 = Math_fround(0), $17 = 0, $18 = 0, $19 = Math_fround(0), $20 = Math_fround(0), $21 = Math_fround(0), wasm2js_i32$0 = 0, wasm2js_i32$1 = 0;
  $17 = al(HEAP32[261] << 2);
  (wasm2js_i32$0 = 3556, wasm2js_i32$1 = al(Math_imul(HEAP32[261], 24))), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  (wasm2js_i32$0 = 3560, wasm2js_i32$1 = al(Math_imul(HEAP32[261], 6))), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
  $8 = al(HEAP32[261] << 2);
  $12 = al(HEAP32[261] << 2);
  $9 = HEAP32[261];
  $2 = Math_imul($9, 6);
  if ($2) {
   $0 = HEAP32[890];
   $1 = HEAP32[889];
   while (1) {
    HEAP32[$1 >> 2] = 0;
    HEAP8[$0 | 0] = 0;
    $1 = $1 + 4 | 0;
    $0 = $0 + 1 | 0;
    $2 = $2 - 1 | 0;
    if ($2) {
     continue
    }
    break;
   };
  }
  if ($9) {
   $2 = HEAP32[294];
   $10 = HEAP32[293];
   $5 = HEAP32[264];
   $6 = HEAP32[306];
   while (1) {
    $11 = ($4 << 2) + $17 | 0;
    HEAP32[$11 >> 2] = 0;
    if (!(!HEAPU8[$4 + $6 | 0] | !$5)) {
     $0 = $10 + Math_imul($4, 12) | 0;
     $19 = HEAPF32[$0 + 8 >> 2];
     $20 = HEAPF32[$0 + 4 >> 2];
     $21 = HEAPF32[$0 >> 2];
     $1 = 0;
     $7 = Math_fround(1.0e9);
     $0 = $2;
     while (1) {
      $3 = Math_fround($20 - HEAPF32[$0 + 4 >> 2]);
      $16 = Math_fround($3 * $3);
      $3 = Math_fround($21 - HEAPF32[$0 >> 2]);
      $16 = Math_fround($16 + Math_fround($3 * $3));
      $3 = Math_fround($19 - HEAPF32[$0 + 8 >> 2]);
      $3 = Math_fround($16 + Math_fround($3 * $3));
      if (!($3 >= $7)) {
       HEAP32[$11 >> 2] = $1;
       $7 = $3;
      }
      $0 = $0 + 12 | 0;
      $1 = $1 + 1 | 0;
      if (($5 | 0) != ($1 | 0)) {
       continue
      }
      break;
     };
    }
    $4 = $4 + 1 | 0;
    if (($4 | 0) != ($9 | 0)) {
     continue
    }
    break;
   };
  }
  $18 = HEAP32[266];
  if ($18) {
   $11 = HEAP32[306];
   $10 = 0;
   while (1) {
    block5 : {
     if (!$9) {
      break block5
     }
     $4 = 0;
     $2 = HEAP32[296];
     $7 = Math_fround(0.0);
     while (1) {
      $0 = $4 << 2;
      $5 = $0 + $8 | 0;
      HEAP32[$5 >> 2] = 0;
      if (HEAPU8[$4 + $11 | 0]) {
       $1 = HEAP32[$0 + $17 >> 2];
       $6 = $2 + ($1 << 2) | 0;
       $0 = 0;
       $1 = HEAP32[295] + ($1 << 4) | 0;
       $3 = Math_fround(0.0);
       while (1) {
        if (($10 | 0) == HEAPU8[$0 + $6 | 0]) {
         $3 = Math_fround($3 + HEAPF32[$1 >> 2]);
         HEAPF32[$5 >> 2] = $3;
        }
        $1 = $1 + 4 | 0;
        $0 = $0 + 1 | 0;
        if (($0 | 0) != 4) {
         continue
        }
        break;
       };
       $7 = Math_fround($3 + $7);
      }
      $4 = $4 + 1 | 0;
      if (($4 | 0) != ($9 | 0)) {
       continue
      }
      break;
     };
     if ($7 <= Math_fround(0.0)) {
      break block5
     }
     $6 = 0;
     $13 = HEAP32[327];
     $0 = $8;
     while (1) {
      $8 = $12;
      $12 = $0;
      $2 = HEAP32[$13 >> 2];
      $0 = 0;
      $14 = HEAP32[326];
      while (1) {
       $15 = $0 << 2;
       $3 = HEAPF32[$15 + $12 >> 2];
       $4 = $0 + 1 | 0;
       $5 = HEAP32[$13 + ($4 << 2) >> 2];
       if ($2 >>> 0 < $5 >>> 0) {
        $1 = $5 - $2 | 0;
        $0 = $14 + ($2 << 2) | 0;
        while (1) {
         $3 = Math_fround(HEAPF32[(HEAP32[$0 >> 2] << 2) + $12 >> 2] + $3);
         $0 = $0 + 4 | 0;
         $1 = $1 - 1 | 0;
         if ($1) {
          continue
         }
         break;
        };
       }
       HEAPF32[$8 + $15 >> 2] = $3 / Math_fround(($5 - $2 | 0) + 1 >>> 0);
       $2 = $5;
       $0 = $4;
       if (($0 | 0) != ($9 | 0)) {
        continue
       }
       break;
      };
      $0 = $8;
      $6 = $6 + 1 | 0;
      if (($6 | 0) != 40) {
       continue
      }
      break;
     };
     $4 = 0;
     $6 = HEAP32[889];
     $5 = $6 + 4 | 0;
     $13 = HEAP32[890];
     while (1) {
      block10 : {
       if (!HEAPU8[$4 + $11 | 0]) {
        break block10
       }
       $14 = Math_imul($4, 6);
       $15 = $6 + ($14 << 2) | 0;
       $0 = 0;
       $1 = 1;
       $2 = $5;
       while (1) {
        $0 = HEAPF32[$2 >> 2] < HEAPF32[$15 + ($0 << 2) >> 2] ? $1 : $0;
        $2 = $2 + 4 | 0;
        $1 = $1 + 1 | 0;
        if (($1 | 0) != 6) {
         continue
        }
        break;
       };
       $7 = HEAPF32[($4 << 2) + $8 >> 2];
       $0 = $0 + $14 | 0;
       $2 = $6 + ($0 << 2) | 0;
       if (!($7 > HEAPF32[$2 >> 2])) {
        break block10
       }
       HEAPF32[$2 >> 2] = $7;
       HEAP8[$0 + $13 | 0] = $10;
      }
      $5 = $5 + 24 | 0;
      $4 = $4 + 1 | 0;
      if (($4 | 0) != ($9 | 0)) {
       continue
      }
      break;
     };
    }
    $10 = $10 + 1 | 0;
    if (($18 | 0) != ($10 | 0)) {
     continue
    }
    break;
   };
  }
  if ($9) {
   $2 = 0;
   $1 = HEAP32[889];
   while (1) {
    $3 = Math_fround(9.999999717180685e-10);
    $0 = 0;
    while (1) {
     $3 = Math_fround(HEAPF32[$0 + $1 >> 2] + $3);
     $0 = $0 + 4 | 0;
     if (($0 | 0) != 24) {
      continue
     }
     break;
    };
    $7 = Math_fround(Math_fround(1.0) / $3);
    $0 = 0;
    while (1) {
     $8 = $0 + $1 | 0;
     HEAPF32[$8 >> 2] = HEAPF32[$8 >> 2] * $7;
     $0 = $0 + 4 | 0;
     if (($0 | 0) != 24) {
      continue
     }
     break;
    };
    $1 = $1 + 24 | 0;
    $2 = $2 + 1 | 0;
    if (($2 | 0) != ($9 | 0)) {
     continue
    }
    break;
   };
  }
 }
 
 function near3($0, $1, $2, $3, $4) {
  var $5 = Math_fround(0), $6 = Math_fround(0), $7 = 0, $8 = Math_fround(0), $9 = 0, $10 = Math_fround(0), $11 = Math_fround(0), $12 = Math_fround(0), $13 = Math_fround(0), $14 = Math_fround(0), $15 = Math_fround(0), $16 = Math_fround(0), $17 = Math_fround(0), $18 = Math_fround(0), $19 = Math_fround(0), $20 = Math_fround(0), $21 = Math_fround(0), $22 = Math_fround(0);
  $9 = __stack_pointer - 48 | 0;
  while (1) {
   $6 = HEAPF32[$1 + $7 >> 2];
   HEAPF32[($9 + 36 | 0) + $7 >> 2] = HEAPF32[$2 + $7 >> 2] - $6;
   HEAPF32[($9 + 24 | 0) + $7 >> 2] = HEAPF32[$3 + $7 >> 2] - $6;
   HEAPF32[($9 + 12 | 0) + $7 >> 2] = HEAPF32[$0 + $7 >> 2] - $6;
   $7 = $7 + 4 | 0;
   if (($7 | 0) != 12) {
    continue
   }
   break;
  };
  $12 = HEAPF32[$9 + 28 >> 2];
  $5 = HEAPF32[$9 + 16 >> 2];
  $18 = HEAPF32[$9 + 24 >> 2];
  $8 = HEAPF32[$9 + 12 >> 2];
  $19 = HEAPF32[$9 + 32 >> 2];
  $10 = HEAPF32[$9 + 20 >> 2];
  $11 = Math_fround(Math_fround(Math_fround($12 * $5) + Math_fround($18 * $8)) + Math_fround($19 * $10));
  $6 = Math_fround(0.0);
  $13 = HEAPF32[$9 + 40 >> 2];
  $14 = HEAPF32[$9 + 36 >> 2];
  $20 = HEAPF32[$9 + 44 >> 2];
  $10 = Math_fround(Math_fround(Math_fround($5 * $13) + Math_fround($8 * $14)) + Math_fround($10 * $20));
  block1 : {
   if (!($10 > Math_fround(0.0))) {
    $5 = Math_fround(0.0);
    if ($11 <= Math_fround(0.0)) {
     break block1
    }
   }
   $16 = HEAPF32[$0 + 4 >> 2];
   $5 = Math_fround($16 - HEAPF32[$2 + 4 >> 2]);
   $21 = HEAPF32[$0 >> 2];
   $8 = Math_fround($21 - HEAPF32[$2 >> 2]);
   $22 = HEAPF32[$0 + 8 >> 2];
   $15 = Math_fround($22 - HEAPF32[$2 + 8 >> 2]);
   $17 = Math_fround(Math_fround(Math_fround($5 * $12) + Math_fround($8 * $18)) + Math_fround($15 * $19));
   $8 = Math_fround(Math_fround(Math_fround($5 * $13) + Math_fround($8 * $14)) + Math_fround($15 * $20));
   if (!($8 < Math_fround(0.0))) {
    $5 = Math_fround(1.0);
    if ($8 >= $17) {
     break block1
    }
   }
   $5 = Math_fround(0.0);
   $15 = Math_fround(Math_fround($17 * $10) - Math_fround($8 * $11));
   if (!($10 < Math_fround(0.0) | $15 > Math_fround(0.0) | $8 > Math_fround(0.0))) {
    $5 = Math_fround($10 / Math_fround($10 - $8));
    break block1;
   }
   $6 = Math_fround($16 - HEAPF32[$3 + 4 >> 2]);
   $16 = Math_fround($21 - HEAPF32[$3 >> 2]);
   $13 = Math_fround(Math_fround($6 * $13) + Math_fround($16 * $14));
   $14 = Math_fround($22 - HEAPF32[$3 + 8 >> 2]);
   $13 = Math_fround($13 + Math_fround($14 * $20));
   $12 = Math_fround(Math_fround(Math_fround($6 * $12) + Math_fround($16 * $18)) + Math_fround($14 * $19));
   if (!($12 < Math_fround(0.0))) {
    $6 = Math_fround(1.0);
    if ($12 >= $13) {
     break block1
    }
   }
   block5 : {
    $10 = Math_fround(Math_fround($13 * $11) - Math_fround($12 * $10));
    if ($11 < Math_fround(0.0) | $10 > Math_fround(0.0)) {
     break block5
    }
    if ($12 > Math_fround(0.0)) {
     break block5
    }
    $6 = Math_fround($11 / Math_fround($11 - $12));
    break block1;
   }
   block6 : {
    $5 = Math_fround(Math_fround($12 * $8) - Math_fround($13 * $17));
    if ($5 > Math_fround(0.0)) {
     break block6
    }
    $6 = Math_fround($17 - $8);
    if ($6 < Math_fround(0.0)) {
     break block6
    }
    $11 = Math_fround($13 - $12);
    if ($11 < Math_fround(0.0)) {
     break block6
    }
    $6 = Math_fround($6 / Math_fround($11 + $6));
    $5 = Math_fround(Math_fround(1.0) - $6);
    break block1;
   }
   $5 = Math_fround(Math_fround(1.0) / Math_fround(Math_fround($10 + $15) + $5));
   $6 = Math_fround($5 * $15);
   $5 = Math_fround($5 * $10);
  }
  HEAPF32[$4 + 8 >> 2] = $6;
  HEAPF32[$4 + 4 >> 2] = $5;
  HEAPF32[$4 >> 2] = Math_fround(1.0) - Math_fround($6 + $5);
  $11 = Math_fround(0.0);
  $7 = 0;
  while (1) {
   $8 = Math_fround(HEAPF32[($9 + 12 | 0) + $7 >> 2] - Math_fround(Math_fround(HEAPF32[($9 + 36 | 0) + $7 >> 2] * $5) + Math_fround($6 * HEAPF32[($9 + 24 | 0) + $7 >> 2])));
   $11 = Math_fround(Math_fround($8 * $8) + $11);
   $7 = $7 + 4 | 0;
   if (($7 | 0) != 12) {
    continue
   }
   break;
  };
  return $11;
 }
 
 function fill($0, $1, $2) {
  var $3 = 0, $4 = 0, $5 = 0, $6 = Math_fround(0), $7 = Math_fround(0), $8 = Math_fround(0), $9 = 0, $10 = 0, $11 = 0;
  $4 = memset(HEAP32[324], 0, 65540);
  $2 = Math_fround(Math_fround(1.0) / $2);
  if ($1) {
   $9 = $4 + 4 | 0;
   $3 = $0;
   $5 = $1;
   while (1) {
    $6 = Math_fround(HEAPF32[$3 >> 2] * $2);
    $10 = Math_fround(Math_trunc($6)) > $6;
    $7 = Math_fround(HEAPF32[$3 + 4 >> 2] * $2);
    $8 = Math_fround(HEAPF32[$3 + 8 >> 2] * $2);
    $10 = (((Math_imul((Math_fround(Math_abs($8)) < Math_fround(2147483648.0) ? ~~$8 : -2147483648) - (Math_fround(Math_trunc($8)) > $8) | 0, 16311) ^ (Math_imul((Math_fround(Math_abs($7)) < Math_fround(2147483648.0) ? ~~$7 : -2147483648) - (Math_fround(Math_trunc($7)) > $7) | 0, 159) ^ Math_imul((Math_fround(Math_abs($6)) < Math_fround(2147483648.0) ? ~~$6 : -2147483648) - $10 | 0, 13405))) & 16383) << 2) + $9 | 0;
    HEAP32[$10 >> 2] = HEAP32[$10 >> 2] + 1;
    $3 = $3 + 12 | 0;
    $5 = $5 - 1 | 0;
    if ($5) {
     continue
    }
    break;
   };
  }
  $3 = 4;
  while (1) {
   $5 = $3 + $4 | 0;
   $11 = HEAP32[$5 >> 2] + $11 | 0;
   HEAP32[$5 >> 2] = $11;
   $3 = $3 + 4 | 0;
   if (($3 | 0) != 65540) {
    continue
   }
   break;
  };
  $5 = 65536;
  $3 = 3664;
  while (1) {
   HEAP8[$3 | 0] = HEAPU8[$4 | 0];
   $3 = $3 + 1 | 0;
   $4 = $4 + 1 | 0;
   $5 = $5 - 1 | 0;
   if ($5) {
    continue
   }
   break;
  };
  if ($1) {
   $3 = 0;
   $11 = HEAP32[325];
   while (1) {
    $6 = Math_fround(HEAPF32[$0 >> 2] * $2);
    $4 = Math_fround(Math_trunc($6)) > $6;
    $7 = Math_fround(HEAPF32[$0 + 4 >> 2] * $2);
    $9 = Math_fround(Math_trunc($7)) > $7;
    $8 = Math_fround(HEAPF32[$0 + 8 >> 2] * $2);
    $10 = Math_fround(Math_trunc($8)) > $8;
    $9 = (((Math_imul((Math_fround(Math_abs($8)) < Math_fround(2147483648.0) ? ~~$8 : -2147483648) - $10 | 0, 16311) ^ (Math_imul((Math_fround(Math_abs($7)) < Math_fround(2147483648.0) ? ~~$7 : -2147483648) - $9 | 0, 159) ^ Math_imul((Math_fround(Math_abs($6)) < Math_fround(2147483648.0) ? ~~$6 : -2147483648) - $4 | 0, 13405))) & 16383) << 2) + 3664 | 0;
    $4 = HEAP32[$9 >> 2];
    HEAP32[$9 >> 2] = $4 + 1;
    HEAP32[$11 + ($4 << 2) >> 2] = $3;
    $0 = $0 + 12 | 0;
    $3 = $3 + 1 | 0;
    if (($3 | 0) != ($1 | 0)) {
     continue
    }
    break;
   };
  }
 }
 
 function unroll() {
  var $0 = 0, $1 = 0, $2 = Math_fround(0), $3 = 0, $4 = 0, $5 = 0, $6 = Math_fround(0), $7 = 0, $8 = 0, $9 = 0, $10 = 0, $11 = 0, $12 = 0, $13 = 0, $14 = 0, $15 = 0, $16 = 0, $17 = 0, $18 = 0, $19 = 0, $20 = 0, $21 = 0, $22 = 0, $23 = 0, $24 = 0, $25 = Math_fround(0), $26 = Math_fround(0), $27 = Math_fround(0), $28 = Math_fround(0);
  $3 = __stack_pointer - 32 | 0;
  block : {
   if (HEAP32[844] != HEAP32[261]) {
    break block
   }
   $10 = HEAP32[853];
   if (!$10) {
    break block
   }
   $16 = HEAP32[281];
   $11 = HEAP32[280];
   $17 = HEAP32[318];
   $18 = HEAP32[319];
   $19 = HEAP32[890];
   $20 = HEAP32[303];
   $21 = HEAP32[889];
   $12 = HEAP32[293];
   $22 = HEAP32[852];
   $23 = HEAP32[850];
   $24 = HEAP32[851];
   while (1) {
    $5 = HEAP32[($9 << 2) + $24 >> 2];
    if (HEAPU8[$5 + $22 | 0]) {
     $13 = Math_imul($5, 12);
     $4 = $13 + $12 | 0;
     $14 = Math_imul(HEAP32[($5 << 2) + $23 >> 2], 12);
     $1 = $14 + $12 | 0;
     $0 = 0;
     while (1) {
      HEAPF32[($3 + 20 | 0) + $0 >> 2] = HEAPF32[$0 + $4 >> 2] - HEAPF32[$0 + $1 >> 2];
      $0 = $0 + 4 | 0;
      if (($0 | 0) != 12) {
       continue
      }
      break;
     };
     $4 = 0;
     HEAP32[$3 + 16 >> 2] = 0;
     HEAP32[$3 + 8 >> 2] = 0;
     HEAP32[$3 + 12 >> 2] = 0;
     $7 = Math_imul($5, 6);
     $6 = HEAPF32[$3 + 28 >> 2];
     $25 = HEAPF32[$3 + 24 >> 2];
     $26 = HEAPF32[$3 + 20 >> 2];
     while (1) {
      $0 = $4 + $7 | 0;
      $2 = HEAPF32[($0 << 2) + $21 >> 2];
      if (!($2 <= Math_fround(0.0))) {
       $27 = Math_fround($25 * $2);
       $28 = Math_fround($26 * $2);
       $2 = Math_fround($6 * $2);
       $0 = Math_imul(HEAPU8[$0 + $19 | 0], 48) + $20 | 0;
       $1 = 0;
       while (1) {
        $8 = ($3 + 8 | 0) + $1 | 0;
        HEAPF32[$8 >> 2] = Math_fround(Math_fround(Math_fround($27 * HEAPF32[$0 + 4 >> 2]) + Math_fround($28 * HEAPF32[$0 >> 2])) + Math_fround($2 * HEAPF32[$0 + 8 >> 2])) + HEAPF32[$8 >> 2];
        $0 = $0 + 16 | 0;
        $1 = $1 + 4 | 0;
        if (($1 | 0) != 12) {
         continue
        }
        break;
       };
      }
      $4 = $4 + 1 | 0;
      if (($4 | 0) != 6) {
       continue
      }
      break;
     };
     $4 = 1;
     $8 = ($5 << 1) + $18 | 0;
     $7 = ($7 << 2) + $17 | 0;
     $0 = 0;
     while (1) {
      block3 : {
       if (!HEAPU8[$0 + $8 | 0]) {
        break block3
       }
       $1 = $7 + Math_imul($0, 12) | 0;
       $2 = Math_fround(Math_fround(Math_fround(HEAPF32[$1 + 4 >> 2] * HEAPF32[$3 + 12 >> 2]) + Math_fround(HEAPF32[$1 >> 2] * HEAPF32[$3 + 8 >> 2])) + Math_fround(HEAPF32[$1 + 8 >> 2] * HEAPF32[$3 + 16 >> 2]));
       if ($2 >= Math_fround(0.0)) {
        break block3
       }
       $0 = 0;
       while (1) {
        $15 = ($3 + 8 | 0) + $0 | 0;
        HEAPF32[$15 >> 2] = HEAPF32[$15 >> 2] - Math_fround(HEAPF32[$0 + $1 >> 2] * $2);
        $0 = $0 + 4 | 0;
        if (($0 | 0) != 12) {
         continue
        }
        break;
       };
      }
      $0 = 1;
      $1 = $4 & 1;
      $4 = 0;
      if ($1) {
       continue
      }
      break;
     };
     $4 = $11 + $13 | 0;
     $1 = $11 + $14 | 0;
     $2 = Math_fround(0.0);
     $0 = 0;
     while (1) {
      $7 = ($3 + 8 | 0) + $0 | 0;
      $6 = Math_fround(HEAPF32[$7 >> 2] + Math_fround(HEAPF32[$0 + $1 >> 2] - HEAPF32[$0 + $4 >> 2]));
      HEAPF32[$7 >> 2] = $6;
      $2 = Math_fround(Math_fround($6 * $6) + $2);
      $0 = $0 + 4 | 0;
      if (($0 | 0) != 12) {
       continue
      }
      break;
     };
     $5 = Math_imul($5, 12) + $16 | 0;
     $2 = Math_fround(Math_min(Math_fround(Math_fround(.019999999552965164) / Math_fround(Math_fround(Math_sqrt($2)) + Math_fround(9.999999717180685e-10))), Math_fround(.6000000238418579)));
     $0 = 0;
     while (1) {
      $1 = $0 + $4 | 0;
      $6 = Math_fround(HEAPF32[($3 + 8 | 0) + $0 >> 2] * $2);
      HEAPF32[$1 >> 2] = HEAPF32[$1 >> 2] + $6;
      $1 = $0 + $5 | 0;
      HEAPF32[$1 >> 2] = HEAPF32[$1 >> 2] + $6;
      $0 = $0 + 4 | 0;
      if (($0 | 0) != 12) {
       continue
      }
      break;
     };
    }
    $9 = $9 + 1 | 0;
    if (($9 | 0) != ($10 | 0)) {
     continue
    }
    break;
   };
  }
 }
 
 function grab($0) {
  $0 = $0 | 0;
  HEAP32[268] = $0;
  $0 = HEAP32[745];
  HEAP32[854] = HEAP32[744];
  HEAP32[855] = $0;
  HEAP32[856] = HEAP32[746];
 }
 
 function press() {
  var $0 = 0;
  $0 = HEAP32[275];
  HEAP32[862] = HEAP32[274];
  HEAP32[863] = $0;
  $0 = HEAP32[273];
  HEAP32[860] = HEAP32[272];
  HEAP32[861] = $0;
 }
 
 function pinHere($0) {
  $0 = Math_fround($0);
  var $1 = 0, $2 = 0, $3 = 0, $4 = 0, $5 = Math_fround(0), $6 = Math_fround(0), $7 = 0, $8 = 0, $9 = 0, $10 = 0, $11 = 0, $12 = 0, $13 = 0, $14 = Math_fround(0), $15 = Math_fround(0), $16 = 0, $17 = 0, $18 = 0, $19 = 0, $20 = 0, $21 = 0, $22 = 0, $23 = 0, $24 = 0, $25 = 0, $26 = 0, $27 = Math_fround(0);
  $7 = __stack_pointer - 16 | 0;
  __stack_pointer = $7;
  $16 = HEAP32[267];
  if ($16) {
   $11 = HEAP32[313];
   $12 = $11 - 4 | 0;
   $22 = HEAP32[301];
   $23 = HEAP32[311];
   $24 = HEAP32[314];
   $17 = HEAP32[312];
   $18 = HEAP32[302];
   $8 = HEAP32[299];
   $19 = HEAP32[265];
   $25 = HEAP32[310];
   $26 = HEAP32[280];
   while (1) {
    $2 = $4 << 2;
    $20 = Math_imul(HEAP32[$2 + $25 >> 2], 12) + $26 | 0;
    if ($19) {
     $9 = $2 + $17 | 0;
     $10 = ($4 << 3) + $11 | 0;
     $13 = $10 + 4 | 0;
     $3 = 0;
     $5 = Math_fround(99.0);
     $1 = $18;
     while (1) {
      $6 = near3($20, Math_imul(HEAP32[$1 >> 2], 12) + $8 | 0, Math_imul(HEAP32[$1 + 4 >> 2], 12) + $8 | 0, Math_imul(HEAP32[$1 + 8 >> 2], 12) + $8 | 0, $7 + 4 | 0);
      if (!($6 >= $5)) {
       HEAP32[$9 >> 2] = $3;
       HEAPF32[$10 >> 2] = HEAPF32[$7 + 8 >> 2];
       HEAPF32[$13 >> 2] = HEAPF32[$7 + 12 >> 2];
       $5 = $6;
      }
      $1 = $1 + 12 | 0;
      $3 = $3 + 1 | 0;
      if (($3 | 0) != ($19 | 0)) {
       continue
      }
      break;
     };
    }
    $3 = Math_imul($4, 24) + $24 | 0;
    HEAPF32[$3 >> 2] = $0;
    if (HEAPF32[$2 + $23 >> 2] < Math_fround(.04500000178813934)) {
     $9 = ($4 << 3) + $11 | 0;
     $10 = $9 + 4 | 0;
     $13 = Math_imul(HEAP32[$2 + $17 >> 2], 12) + $18 | 0;
     $6 = Math_fround(0.0);
     $2 = 0;
     while (1) {
      $1 = 0;
      $14 = Math_fround(0.0);
      $15 = Math_fround(0.0);
      while (1) {
       $21 = Math_imul(HEAP32[$1 + $13 >> 2], 3) + $2 << 2;
       $27 = HEAPF32[$21 + $22 >> 2];
       if ($1) {
        $5 = HEAPF32[$1 + $12 >> 2]
       } else {
        $5 = Math_fround(Math_fround(1.0) - Math_fround(HEAPF32[$9 >> 2] + HEAPF32[$10 >> 2]))
       }
       $14 = Math_fround(Math_fround($27 * $5) + $14);
       $15 = Math_fround(Math_fround(HEAPF32[$8 + $21 >> 2] * $5) + $15);
       $1 = $1 + 4 | 0;
       if (($1 | 0) != 12) {
        continue
       }
       break;
      };
      $6 = Math_fround(Math_fround(Math_fround(HEAPF32[($2 << 2) + $20 >> 2] - $15) * $14) + $6);
      $2 = $2 + 1 | 0;
      if (($2 | 0) != 3) {
       continue
      }
      break;
     };
     HEAPF32[$3 >> 2] = Math_max(Math_fround(Math_min($6, Math_fround(.029999999329447746))), $0);
    }
    $12 = $12 + 8 | 0;
    $4 = $4 + 1 | 0;
    if (($16 | 0) != ($4 | 0)) {
     continue
    }
    break;
   };
  }
  __stack_pointer = $7 + 16 | 0;
 }
 
 function pinLift($0) {
  $0 = Math_fround($0);
  var $1 = 0, $2 = 0, $3 = 0;
  $1 = HEAP32[267];
  if ($1) {
   $2 = HEAP32[314];
   $3 = HEAP32[311];
   while (1) {
    if (!(HEAPF32[$3 >> 2] < Math_fround(.04500000178813934))) {
     HEAPF32[$2 >> 2] = $0
    }
    $3 = $3 + 4 | 0;
    $2 = $2 + 24 | 0;
    $1 = $1 - 1 | 0;
    if ($1) {
     continue
    }
    break;
   };
  }
 }
 
 function still() {
  var $0 = 0, $1 = 0, $2 = 0, $3 = 0, $4 = 0;
  $0 = HEAP32[299];
  $2 = HEAP32[301];
  skin($0, $2);
  $1 = HEAP32[264];
  if ($1) {
   $1 = Math_imul($1, 3);
   $4 = $1 >>> 0 <= 1 ? 1 : $1;
   $1 = HEAP32[300];
   $3 = HEAP32[298];
   while (1) {
    HEAPF32[$3 >> 2] = HEAPF32[$0 >> 2];
    HEAPF32[$1 >> 2] = HEAPF32[$2 >> 2];
    $0 = $0 + 4 | 0;
    $3 = $3 + 4 | 0;
    $2 = $2 + 4 | 0;
    $1 = $1 + 4 | 0;
    $4 = $4 - 1 | 0;
    if ($4) {
     continue
    }
    break;
   };
  }
  $0 = HEAP32[261];
  if ($0) {
   $0 = Math_imul($0, 3);
   $3 = $0 >>> 0 <= 1 ? 1 : $0;
   $0 = HEAP32[281];
   $2 = HEAP32[280];
   $1 = HEAP32[282];
   while (1) {
    HEAP32[$1 >> 2] = 0;
    HEAPF32[$0 >> 2] = HEAPF32[$2 >> 2];
    $1 = $1 + 4 | 0;
    $2 = $2 + 4 | 0;
    $0 = $0 + 4 | 0;
    $3 = $3 - 1 | 0;
    if ($3) {
     continue
    }
    break;
   };
  }
  normals();
 }
 
 function watch($0) {
  $0 = $0 | 0;
  var $1 = 0, $2 = 0, $3 = Math_fround(0), $4 = Math_fround(0), $5 = 0, $6 = 0, $7 = 0, $8 = 0, $9 = 0, $10 = 0, $11 = Math_fround(0), $12 = 0, wasm2js_i32$0 = 0, wasm2js_i32$1 = 0;
  $8 = HEAP32[868];
  $2 = HEAP32[261];
  if (($8 | 0) != ($2 | 0)) {
   HEAP32[868] = $2;
   (wasm2js_i32$0 = 3476, wasm2js_i32$1 = al(Math_imul($2, 12))), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   (wasm2js_i32$0 = 3480, wasm2js_i32$1 = al(Math_imul(HEAP32[261], 12))), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   $8 = HEAP32[261];
   $0 = 1;
  }
  $9 = HEAP32[869];
  if ($8) {
   $6 = HEAP32[280];
   $7 = HEAP32[870];
   $2 = $9;
   while (1) {
    block3 : {
     if ($0) {
      $1 = 0;
      while (1) {
       HEAPF32[$1 + $2 >> 2] = HEAPF32[$1 + $6 >> 2];
       HEAP32[$1 + $7 >> 2] = 0;
       $1 = $1 + 4 | 0;
       if (($1 | 0) != 12) {
        continue
       }
       break;
      };
      break block3;
     }
     $3 = Math_fround(0.0);
     $1 = 0;
     while (1) {
      $5 = $1 + $7 | 0;
      $4 = HEAPF32[$5 >> 2];
      $4 = Math_fround(Math_fround(Math_fround(HEAPF32[$1 + $6 >> 2] - Math_fround(HEAPF32[$1 + $2 >> 2] + $4)) * Math_fround(.20000000298023224)) + $4);
      HEAPF32[$5 >> 2] = $4;
      $3 = Math_fround(Math_fround($4 * $4) + $3);
      $1 = $1 + 4 | 0;
      if (($1 | 0) != 12) {
       continue
      }
      break;
     };
     $4 = Math_fround(Math_min(Math_fround(Math_fround(Math_fround(Math_sqrt($3)) * Math_fround(220.0)) + Math_fround(.20000000298023224)), Math_fround(1.0)));
     $1 = 0;
     while (1) {
      $5 = $1 + $2 | 0;
      $3 = Math_fround(HEAPF32[$1 + $7 >> 2] + HEAPF32[$5 >> 2]);
      $10 = $1 + $6 | 0;
      $3 = Math_fround($3 + Math_fround(Math_fround(HEAPF32[$10 >> 2] - $3) * $4));
      HEAPF32[$5 >> 2] = $3;
      $11 = HEAPF32[$10 >> 2];
      if (!(Math_fround(Math_abs(Math_fround($11 - $3))) <= Math_fround(.019999999552965164))) {
       HEAPF32[$5 >> 2] = $11
      }
      $1 = $1 + 4 | 0;
      if (($1 | 0) != 12) {
       continue
      }
      break;
     };
    }
    $6 = $6 + 12 | 0;
    $2 = $2 + 12 | 0;
    $7 = $7 + 12 | 0;
    $12 = $12 + 1 | 0;
    if (($12 | 0) != ($8 | 0)) {
     continue
    }
    break;
   };
  }
  return $9 | 0;
 }
 
 function covered() {
  return HEAP32[871];
 }
 
 function tuck($0) {
  $0 = $0 | 0;
  var $1 = 0, $2 = 0, $3 = 0, $4 = 0, $5 = Math_fround(0), $6 = 0, $7 = Math_fround(0), $8 = 0, $9 = 0, $10 = 0, $11 = 0, $12 = 0, $13 = 0, $14 = 0, $15 = Math_fround(0), $16 = 0, $17 = Math_fround(0), $18 = 0, $19 = 0, $20 = 0, $21 = 0, $22 = 0, $23 = 0, $24 = Math_fround(0), $25 = 0, $26 = Math_fround(0), $27 = Math_fround(0), $28 = Math_fround(0), $29 = Math_fround(0), wasm2js_i32$0 = 0, wasm2js_i32$1 = 0;
  $4 = HEAP32[264];
  if (($4 | 0) != HEAP32[872]) {
   HEAP32[872] = $4;
   (wasm2js_i32$0 = 3492, wasm2js_i32$1 = al($4 << 2)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   (wasm2js_i32$0 = 3496, wasm2js_i32$1 = al(HEAP32[264] << 3)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   (wasm2js_i32$0 = 3500, wasm2js_i32$1 = al(Math_imul(HEAP32[261], 12))), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   (wasm2js_i32$0 = 3504, wasm2js_i32$1 = al(HEAP32[261] << 2)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   (wasm2js_i32$0 = 3508, wasm2js_i32$1 = al(Math_imul(HEAP32[261], 12))), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   (wasm2js_i32$0 = 3484, wasm2js_i32$1 = al(HEAP32[261] << 2)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   (wasm2js_i32$0 = 3512, wasm2js_i32$1 = al(HEAP32[261] << 2)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   $0 = 1;
  }
  $12 = HEAP32[261];
  if ($12) {
   $4 = Math_imul($12, 3);
   $3 = $4 >>> 0 <= 1 ? 1 : $4;
   $1 = HEAP32[877];
   $2 = HEAP32[869];
   while (1) {
    HEAPF32[$1 >> 2] = HEAPF32[$2 >> 2];
    $2 = $2 + 4 | 0;
    $1 = $1 + 4 | 0;
    $3 = $3 - 1 | 0;
    if ($3) {
     continue
    }
    break;
   };
  }
  iron();
  $16 = HEAP32[264];
  $23 = $16 << 2;
  $4 = HEAP32[874];
  if ($16) {
   memset($4, 0, $23)
  }
  block4 : {
   if (!$12) {
    $8 = HEAP32[302];
    break block4;
   }
   memset(HEAP32[875], 0, $12 << 2);
   $21 = HEAP32[879];
   $20 = HEAP32[318];
   $14 = HEAP32[316];
   $18 = HEAP32[877];
   $10 = HEAP32[319];
   $8 = HEAP32[302];
   while (1) {
    $13 = Math_imul($19, 6);
    $11 = $19 << 1;
    $22 = $18 + Math_imul($19, 12) | 0;
    $2 = 1;
    $1 = 0;
    while (1) {
     $9 = $1 | $11;
     block5 : {
      if (!HEAPU8[$9 + $10 | 0]) {
       break block5
      }
      $3 = $13 + Math_imul($1, 3) << 2;
      $1 = $3 + $20 | 0;
      $3 = $3 + $14 | 0;
      if (Math_fround(Math_fround(Math_fround(HEAPF32[$1 + 4 >> 2] * Math_fround(HEAPF32[$22 + 4 >> 2] - HEAPF32[$3 + 4 >> 2])) + Math_fround(HEAPF32[$1 >> 2] * Math_fround(HEAPF32[$22 >> 2] - HEAPF32[$3 >> 2]))) + Math_fround(HEAPF32[$1 + 8 >> 2] * Math_fround(HEAPF32[$22 + 8 >> 2] - HEAPF32[$3 + 8 >> 2]))) >= Math_fround(.03200000151991844)) {
       break block5
      }
      $3 = Math_imul(HEAP32[$21 + ($9 << 2) >> 2], 12) + $8 | 0;
      HEAP32[(HEAP32[$3 + 8 >> 2] << 2) + $4 >> 2] = 1065353216;
      HEAP32[(HEAP32[$3 + 4 >> 2] << 2) + $4 >> 2] = 1065353216;
      HEAP32[(HEAP32[$3 >> 2] << 2) + $4 >> 2] = 1065353216;
     }
     $1 = 1;
     $3 = $2 & 1;
     $2 = 0;
     if ($3) {
      continue
     }
     break;
    };
    $19 = $19 + 1 | 0;
    if (($19 | 0) != ($12 | 0)) {
     continue
    }
    break;
   };
  }
  $3 = $4 + $23 | 0;
  $18 = HEAP32[305];
  $20 = HEAP32[304];
  block12 : {
   while (1) {
    block11 : {
     $2 = $3;
     $3 = $4;
     if ($16) {
      $4 = HEAP32[$20 >> 2];
      $1 = 0;
      $14 = ($6 | 0) == 5;
      while (1) {
       $10 = $1 << 2;
       $15 = HEAPF32[$10 + $3 >> 2];
       $7 = Math_fround(1.0);
       $9 = $1 + 1 | 0;
       $11 = HEAP32[$20 + ($9 << 2) >> 2];
       if ($4 >>> 0 < $11 >>> 0) {
        while (1) {
         $13 = Math_imul(HEAP32[$18 + ($4 << 2) >> 2], 12) + $8 | 0;
         $1 = 0;
         while (1) {
          $5 = HEAPF32[(HEAP32[$1 + $13 >> 2] << 2) + $3 >> 2];
          $17 = Math_fround(Math_max($5, $15));
          block9 : {
           if ($6 >>> 0 <= 1) {
            break block9
           }
           $17 = Math_fround(Math_min($5, $15));
           if (!$14) {
            break block9
           }
           $7 = Math_fround($7 + Math_fround(1.0));
           $17 = Math_fround($5 + $15);
          }
          $15 = $17;
          $1 = $1 + 4 | 0;
          if (($1 | 0) != 12) {
           continue
          }
          break;
         };
         $4 = $4 + 1 | 0;
         if (($11 | 0) != ($4 | 0)) {
          continue
         }
         break;
        }
       }
       HEAPF32[$2 + $10 >> 2] = $15 / ($14 ? $7 : Math_fround(1.0));
       $4 = $11;
       $1 = $9;
       if (($16 | 0) != ($1 | 0)) {
        continue
       }
       break;
      };
      $4 = $2;
      $6 = $6 + 1 | 0;
      if (($6 | 0) == 6) {
       break block11
      }
      continue;
     }
     $4 = $2;
     $6 = $6 + 1 | 0;
     if (($6 | 0) != 6) {
      continue
     }
     break block12;
    }
    break;
   };
   $1 = HEAP32[873];
   while (1) {
    $5 = HEAPF32[$2 >> 2];
    $7 = HEAPF32[$1 >> 2];
    HEAPF32[$1 >> 2] = Math_fround(($0 ? Math_fround(1.0) : $5 > $7 ? Math_fround(.5) : Math_fround(.25)) * Math_fround($5 - $7)) + $7;
    $2 = $2 + 4 | 0;
    $1 = $1 + 4 | 0;
    $16 = $16 - 1 | 0;
    if ($16) {
     continue
    }
    break;
   };
  }
  $7 = HEAPF32[338];
  $8 = 0;
  block13 : {
   if (!$12) {
    break block13
   }
   $25 = 1;
   $3 = HEAP32[306];
   block17 : {
    if (!HEAPU8[$3 | 0]) {
     $1 = 1;
     block16 : {
      while (1) {
       if (($1 | 0) != ($12 | 0)) {
        $2 = $1 + $3 | 0;
        $4 = $1 + 1 | 0;
        $1 = $4;
        if (!HEAPU8[$2 | 0]) {
         continue
        }
        break block16;
       }
       break;
      };
      $25 = 0;
      $8 = $12;
      break block17;
     }
     $8 = $4 - 1 | 0;
     $25 = $8 >>> 0 < $12 >>> 0;
    }
   }
   $16 = 0;
   $20 = HEAP32[316];
   $14 = HEAP32[319];
   $18 = HEAP32[318];
   $2 = $18;
   $10 = HEAP32[877];
   $6 = $10;
   while (1) {
    $13 = Math_imul($16, 6);
    $11 = $14 + ($16 << 1) | 0;
    $21 = $10 + Math_imul($16, 12) | 0;
    $3 = 1;
    $1 = 0;
    while (1) {
     block18 : {
      if (!HEAPU8[$1 + $11 | 0]) {
       break block18
      }
      $4 = $13 + Math_imul($1, 3) << 2;
      $9 = $4 + $18 | 0;
      $4 = $4 + $20 | 0;
      $5 = Math_fround(Math_fround(Math_fround(HEAPF32[$9 + 4 >> 2] * Math_fround(HEAPF32[$21 + 4 >> 2] - HEAPF32[$4 + 4 >> 2])) + Math_fround(HEAPF32[$9 >> 2] * Math_fround(HEAPF32[$21 >> 2] - HEAPF32[$4 >> 2]))) + Math_fround(HEAPF32[$9 + 8 >> 2] * Math_fround(HEAPF32[$21 + 8 >> 2] - HEAPF32[$4 + 8 >> 2])));
      if ($5 >= Math_fround(.001500000013038516) | $5 <= Math_fround(-.029999999329447746)) {
       break block18
      }
      $5 = Math_fround(Math_fround(.001500000013038516) - $5);
      $9 = Math_imul($1, 12) + $2 | 0;
      $1 = 0;
      while (1) {
       $4 = $1 + $6 | 0;
       HEAPF32[$4 >> 2] = HEAPF32[$4 >> 2] + Math_fround(HEAPF32[$1 + $9 >> 2] * $5);
       $1 = $1 + 4 | 0;
       if (($1 | 0) != 12) {
        continue
       }
       break;
      };
     }
     $1 = 1;
     $4 = $3;
     $3 = 0;
     if ($4) {
      continue
     }
     break;
    };
    $2 = $2 + 24 | 0;
    $6 = $6 + 12 | 0;
    $16 = $16 + 1 | 0;
    if (($16 | 0) != ($12 | 0)) {
     continue
    }
    break;
   };
  }
  $22 = $8 >>> 0 >= $12 >>> 0;
  if (!$22) {
   $29 = Math_fround($7 + Math_fround(1.0000000474974513e-03));
   $18 = HEAP32[876];
   $23 = HEAP32[875];
   $10 = HEAP32[857];
   $13 = HEAP32[284];
   $21 = HEAP32[326];
   $20 = HEAP32[327];
   $19 = HEAP32[877];
   $11 = HEAP32[320];
   $9 = HEAP32[321];
   $4 = $8;
   while (1) {
    $26 = Math_fround(0.0);
    block20 : {
     if (!HEAPU8[$4 + $9 | 0]) {
      break block20
     }
     $1 = $19 + Math_imul($4, 12) | 0;
     $27 = HEAPF32[$1 + 4 >> 2];
     $3 = HEAP32[$11 + ($4 << 2) >> 2];
     $6 = Math_imul($3, 3);
     $2 = $19 + ($6 << 2) | 0;
     $17 = Math_fround($27 - HEAPF32[$2 + 4 >> 2]);
     $28 = HEAPF32[$1 >> 2];
     $24 = Math_fround($28 - HEAPF32[$2 >> 2]);
     $7 = HEAPF32[$1 + 8 >> 2];
     $5 = Math_fround($7 - HEAPF32[$2 + 8 >> 2]);
     $15 = Math_fround(Math_fround(Math_fround($17 * $17) + Math_fround($24 * $24)) + Math_fround($5 * $5));
     $1 = $20 + ($3 << 2) | 0;
     $2 = HEAP32[$1 + 4 >> 2];
     $1 = HEAP32[$1 >> 2];
     if ($2 >>> 0 > $1 >>> 0) {
      $6 = $2 - $1 | 0;
      $1 = $21 + ($1 << 2) | 0;
      while (1) {
       $2 = HEAP32[$1 >> 2];
       $14 = $19 + Math_imul($2, 12) | 0;
       $5 = Math_fround($27 - HEAPF32[$14 + 4 >> 2]);
       $17 = Math_fround($5 * $5);
       $5 = Math_fround($28 - HEAPF32[$14 >> 2]);
       $17 = Math_fround($17 + Math_fround($5 * $5));
       $5 = Math_fround($7 - HEAPF32[$14 + 8 >> 2]);
       $5 = Math_fround($17 + Math_fround($5 * $5));
       $14 = $5 < $15;
       $15 = $14 ? $5 : $15;
       $3 = $14 ? $2 : $3;
       $1 = $1 + 4 | 0;
       $6 = $6 - 1 | 0;
       if ($6) {
        continue
       }
       break;
      };
      $6 = Math_imul($3, 3);
      $2 = $19 + ($6 << 2) | 0;
      $5 = Math_fround($7 - HEAPF32[$2 + 8 >> 2]);
      $17 = Math_fround($27 - HEAPF32[$2 + 4 >> 2]);
      $24 = Math_fround($28 - HEAPF32[$2 >> 2]);
     }
     $2 = $13 + ($6 << 2) | 0;
     $5 = Math_fround(Math_fround(Math_fround(HEAPF32[$2 + 4 >> 2] * $17) + Math_fround(HEAPF32[$2 >> 2] * $24)) + Math_fround(HEAPF32[$2 + 8 >> 2] * $5));
     if (!($5 < $29) | $5 <= (HEAPU8[$4 + $10 | 0] > 6 ? Math_fround(-.029999999329447746) : Math_fround(-.012000000104308128)) | $15 >= Math_fround(3.9999998989515007e-04)) {
      break block20
     }
     $5 = Math_fround($29 - $5);
     $7 = Math_fround(Math_min($5, Math_fround(.006000000052154064)));
     $3 = $3 << 2;
     $2 = $3 + $23 | 0;
     if (!($7 <= HEAPF32[$2 >> 2])) {
      HEAPF32[$2 >> 2] = $7
     }
     $26 = Math_fround($5 - $7);
     $3 = $3 + $20 | 0;
     $2 = HEAP32[$3 + 4 >> 2];
     $3 = HEAP32[$3 >> 2];
     if ($2 >>> 0 <= $3 >>> 0) {
      break block20
     }
     $2 = $2 - $3 | 0;
     $5 = Math_fround($7 * Math_fround(.800000011920929));
     $1 = $21 + ($3 << 2) | 0;
     while (1) {
      $3 = $23 + (HEAP32[$1 >> 2] << 2) | 0;
      if (!($5 <= HEAPF32[$3 >> 2])) {
       HEAPF32[$3 >> 2] = $5
      }
      $1 = $1 + 4 | 0;
      $2 = $2 - 1 | 0;
      if ($2) {
       continue
      }
      break;
     };
    }
    $2 = $18 + ($4 << 2) | 0;
    $5 = HEAPF32[$2 >> 2];
    HEAPF32[$2 >> 2] = Math_fround(($0 ? Math_fround(1.0) : $5 < $26 ? Math_fround(.699999988079071) : Math_fround(.20000000298023224)) * Math_fround($26 - $5)) + $5;
    $4 = $4 + 1 | 0;
    if (($4 | 0) != ($12 | 0)) {
     continue
    }
    break;
   };
  }
  if ($8) {
   $4 = 0;
   $3 = HEAP32[877];
   $6 = HEAP32[284];
   $11 = HEAP32[876];
   $9 = HEAP32[875];
   while (1) {
    $2 = $4 << 2;
    $13 = $2 + $11 | 0;
    $5 = HEAPF32[$2 + $9 >> 2];
    $7 = HEAPF32[$13 >> 2];
    HEAPF32[$13 >> 2] = Math_fround(($0 ? Math_fround(1.0) : $5 > $7 ? Math_fround(.699999988079071) : Math_fround(.20000000298023224)) * Math_fround($5 - $7)) + $7;
    $1 = 0;
    while (1) {
     $2 = $1 + $3 | 0;
     HEAPF32[$2 >> 2] = HEAPF32[$2 >> 2] - Math_fround(HEAPF32[$13 >> 2] * HEAPF32[$1 + $6 >> 2]);
     $1 = $1 + 4 | 0;
     if (($1 | 0) != 12) {
      continue
     }
     break;
    };
    $6 = $6 + 12 | 0;
    $3 = $3 + 12 | 0;
    $4 = $4 + 1 | 0;
    if (($8 | 0) != ($4 | 0)) {
     continue
    }
    break;
   };
  }
  if (!$22) {
   $3 = HEAP32[877] + Math_imul($8, 12) | 0;
   $14 = HEAP32[320];
   $18 = HEAP32[284];
   $10 = HEAP32[321];
   $13 = HEAP32[876];
   $4 = $8;
   while (1) {
    $1 = $4 << 2;
    $11 = $1 + $13 | 0;
    if (!(HEAPF32[$11 >> 2] <= Math_fround(9.999999747378752e-06))) {
     $2 = $4;
     if (HEAPU8[$10 + $2 | 0]) {
      $2 = HEAP32[$1 + $14 >> 2]
     }
     $9 = $18 + Math_imul($2, 12) | 0;
     $1 = 0;
     while (1) {
      $2 = $1 + $3 | 0;
      HEAPF32[$2 >> 2] = HEAPF32[$2 >> 2] + Math_fround(HEAPF32[$11 >> 2] * HEAPF32[$1 + $9 >> 2]);
      $1 = $1 + 4 | 0;
      if (($1 | 0) != 12) {
       continue
      }
      break;
     };
    }
    $3 = $3 + 12 | 0;
    $4 = $4 + 1 | 0;
    if (($4 | 0) != ($12 | 0)) {
     continue
    }
    break;
   };
  }
  block28 : {
   if (!$25) {
    break block28
   }
   $3 = HEAP32[878];
   if ($8) {
    memset($3, 0, $8 << 2)
   }
   if (!$22) {
    $6 = $12 - $8 | 0;
    $1 = HEAP32[321] + $8 | 0;
    $2 = HEAP32[320] + ($8 << 2) | 0;
    while (1) {
     if (HEAPU8[$1 | 0]) {
      HEAP32[(HEAP32[$2 >> 2] << 2) + $3 >> 2] = 1065353216
     }
     $1 = $1 + 1 | 0;
     $2 = $2 + 4 | 0;
     $6 = $6 - 1 | 0;
     if ($6) {
      continue
     }
     break;
    };
   }
   $10 = 0;
   $12 = HEAP32[326];
   $13 = HEAP32[327];
   while (1) {
    if ($8) {
     $1 = HEAP32[$13 >> 2];
     $2 = 0;
     while (1) {
      $11 = ($2 << 2) + $3 | 0;
      $15 = HEAPF32[$11 >> 2];
      $4 = $2 + 1 | 0;
      $9 = HEAP32[$13 + ($4 << 2) >> 2];
      if ($1 >>> 0 < $9 >>> 0) {
       $2 = $9 - $1 | 0;
       $1 = $12 + ($1 << 2) | 0;
       while (1) {
        $5 = Math_fround(HEAPF32[(HEAP32[$1 >> 2] << 2) + $3 >> 2] + Math_fround(-.11999999731779099));
        $15 = $5 > $15 ? $5 : $15;
        $1 = $1 + 4 | 0;
        $2 = $2 - 1 | 0;
        if ($2) {
         continue
        }
        break;
       };
      }
      HEAPF32[$11 >> 2] = $15;
      $1 = $9;
      $2 = $4;
      if (($8 | 0) != ($2 | 0)) {
       continue
      }
      break;
     };
     $10 = $10 + 1 | 0;
     if (($10 | 0) != 3) {
      continue
     }
     $7 = $0 ? Math_fround(1.0) : Math_fround(.30000001192092896);
     $1 = HEAP32[871];
     while (1) {
      $5 = HEAPF32[$1 >> 2];
      HEAPF32[$1 >> 2] = Math_fround(Math_fround(HEAPF32[$3 >> 2] - $5) * $7) + $5;
      $3 = $3 + 4 | 0;
      $1 = $1 + 4 | 0;
      $8 = $8 - 1 | 0;
      if ($8) {
       continue
      }
      break;
     };
     break block28;
    }
    $10 = $10 + 1 | 0;
    if (($10 | 0) != 3) {
     continue
    }
    break;
   };
  }
  return HEAP32[873];
 }
 
 function iron() {
  var $0 = 0, $1 = 0, $2 = 0, $3 = 0, $4 = 0, $5 = Math_fround(0), $6 = 0, $7 = Math_fround(0), $8 = 0, $9 = 0, $10 = 0, $11 = 0, $12 = 0, $13 = 0, $14 = 0, $15 = Math_fround(0), $16 = Math_fround(0), $17 = 0, $18 = 0, $19 = 0, $20 = 0, $21 = 0, $22 = 0, $23 = 0, $24 = 0, $25 = 0, $26 = 0, $27 = 0, $28 = 0, wasm2js_i32$0 = 0, wasm2js_i32$1 = 0;
  block7 : {
   block2 : {
    $8 = HEAP32[17302];
    $3 = HEAP32[261];
    block4 : {
     if (($8 | 0) != ($3 | 0)) {
      HEAP32[17302] = $3;
      (wasm2js_i32$0 = 69212, wasm2js_i32$1 = al($3 << 3)), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
      (wasm2js_i32$0 = 69216, wasm2js_i32$1 = al(Math_imul(HEAP32[261], 24))), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
      (wasm2js_i32$0 = 3528, wasm2js_i32$1 = al(Math_imul(HEAP32[261], 12))), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
      $9 = al(HEAP32[261] << 2);
      HEAP32[17305] = $9;
      $8 = HEAP32[261];
      if (!$8) {
       $13 = HEAP32[17303];
       break block2;
      }
      $4 = HEAP32[326];
      $14 = HEAP32[848];
      $10 = HEAP32[327];
      $11 = HEAP32[844] != ($8 | 0);
      while (1) {
       $5 = Math_fround(1.0);
       block3 : {
        if ($11) {
         break block3
        }
        $1 = $10 + ($6 << 2) | 0;
        $3 = HEAP32[$1 + 4 >> 2];
        $1 = HEAP32[$1 >> 2];
        if ($3 >>> 0 <= $1 >>> 0) {
         break block3
        }
        $2 = $3 - $1 | 0;
        $0 = $4 + ($1 << 2) | 0;
        $3 = $14 + Math_imul($6, 12) | 0;
        $15 = HEAPF32[$3 + 8 >> 2];
        $16 = HEAPF32[$3 + 4 >> 2];
        $7 = HEAPF32[$3 >> 2];
        while (1) {
         $3 = $14 + Math_imul(HEAP32[$0 >> 2], 12) | 0;
         $5 = Math_fround(Math_min(Math_fround(Math_fround(Math_fround(HEAPF32[$3 + 4 >> 2] * $16) + Math_fround(HEAPF32[$3 >> 2] * $7)) + Math_fround(HEAPF32[$3 + 8 >> 2] * $15)), $5));
         $0 = $0 + 4 | 0;
         $2 = $2 - 1 | 0;
         if ($2) {
          continue
         }
         break;
        };
       }
       HEAPF32[$9 + ($6 << 2) >> 2] = Math_min(Math_fround($5 + Math_fround(-.4000000059604645)), Math_fround(.5));
       $6 = $6 + 1 | 0;
       if (($6 | 0) != ($8 | 0)) {
        continue
       }
       break;
      };
      $13 = HEAP32[17303];
      $12 = $13 + ($8 << 2) | 0;
      break block4;
     }
     $13 = HEAP32[17303];
     if (!$8) {
      break block2
     }
     $12 = ($8 << 2) + $13 | 0;
    }
    $1 = 0;
    $4 = HEAP32[17305];
    $6 = HEAP32[326];
    $14 = HEAP32[284];
    $10 = HEAP32[327];
    $0 = HEAP32[$10 >> 2];
    while (1) {
     $5 = Math_fround(1.0);
     $3 = $1 + 1 | 0;
     $11 = HEAP32[$10 + ($3 << 2) >> 2];
     if ($0 >>> 0 < $11 >>> 0) {
      $2 = $11 - $0 | 0;
      $0 = $6 + ($0 << 2) | 0;
      $9 = $14 + Math_imul($1, 12) | 0;
      $15 = HEAPF32[$9 + 8 >> 2];
      $16 = HEAPF32[$9 + 4 >> 2];
      $7 = HEAPF32[$9 >> 2];
      while (1) {
       $9 = $14 + Math_imul(HEAP32[$0 >> 2], 12) | 0;
       $5 = Math_fround(Math_min(Math_fround(Math_fround(Math_fround(HEAPF32[$9 + 4 >> 2] * $16) + Math_fround(HEAPF32[$9 >> 2] * $7)) + Math_fround(HEAPF32[$9 + 8 >> 2] * $15)), $5));
       $0 = $0 + 4 | 0;
       $2 = $2 - 1 | 0;
       if ($2) {
        continue
       }
       break;
      };
     }
     $1 = $1 << 2;
     HEAPF32[$1 + $12 >> 2] = Math_max(Math_fround(Math_min(Math_fround(Math_fround(HEAPF32[$1 + $4 >> 2] - $5) * Math_fround(1.100000023841858)), Math_fround(.8500000238418579))), Math_fround(0.0));
     $0 = $11;
     $1 = $3;
     if (($1 | 0) != ($8 | 0)) {
      continue
     }
     break;
    };
    $3 = Math_imul($8, 3);
    $2 = $3 >>> 0 <= 1 ? 1 : $3;
    $0 = HEAP32[882];
    $4 = HEAP32[284];
    while (1) {
     HEAPF32[$0 >> 2] = HEAPF32[$4 >> 2];
     $4 = $4 + 4 | 0;
     $0 = $0 + 4 | 0;
     $2 = $2 - 1 | 0;
     if ($2) {
      continue
     }
     break;
    };
    $0 = 0;
    $11 = HEAP32[17305];
    $21 = HEAP32[326];
    $19 = HEAP32[327];
    $2 = HEAP32[$19 >> 2];
    while (1) {
     $10 = $0 << 2;
     $5 = HEAPF32[$10 + $12 >> 2];
     $3 = $0 + 1 | 0;
     $1 = HEAP32[($3 << 2) + $19 >> 2];
     if ($2 >>> 0 < $1 >>> 0) {
      $4 = $1 - $2 | 0;
      $0 = ($2 << 2) + $21 | 0;
      while (1) {
       $5 = Math_fround(Math_max(Math_fround(HEAPF32[(HEAP32[$0 >> 2] << 2) + $12 >> 2] * Math_fround(.6000000238418579)), $5));
       $0 = $0 + 4 | 0;
       $4 = $4 - 1 | 0;
       if ($4) {
        continue
       }
       break;
      };
     }
     HEAPF32[$10 + $13 >> 2] = HEAPF32[$10 + $11 >> 2] < Math_fround(-.5) ? Math_fround(0.0) : $5;
     $2 = $1;
     $0 = $3;
     if (($0 | 0) != ($8 | 0)) {
      continue
     }
     break;
    };
    $1 = 0;
    break block7;
   }
   $8 = 0;
   $21 = HEAP32[326];
   $19 = HEAP32[327];
   $1 = 1;
  }
  $23 = $1;
  $24 = $19 + 4 | 0;
  $10 = HEAP32[882];
  $11 = HEAP32[877];
  $25 = HEAP32[845];
  $26 = HEAP32[846];
  $27 = HEAP32[847];
  $3 = HEAP32[17304];
  $28 = HEAP32[844] != ($8 | 0);
  while (1) {
   block8 : {
    if ($23) {
     break block8
    }
    $18 = 0;
    $2 = $3;
    while (1) {
     $20 = $18 << 2;
     $12 = $20 + $13 | 0;
     block9 : {
      if (HEAPF32[$12 >> 2] < Math_fround(.019999999552965164)) {
       break block9
      }
      $0 = Math_imul($18, 24) + $3 | 0;
      HEAP32[$0 >> 2] = 0;
      HEAP32[$0 + 4 >> 2] = 0;
      $1 = $0 + 16 | 0;
      HEAP32[$1 >> 2] = 0;
      HEAP32[$1 + 4 >> 2] = 0;
      $1 = $0 + 8 | 0;
      HEAP32[$1 >> 2] = 0;
      HEAP32[$1 + 4 >> 2] = 0;
      block11 : {
       if (!(HEAPU8[$18 + $27 | 0] | $28)) {
        $17 = 1;
        $1 = 0;
        break block11;
       }
       $17 = 0;
       $1 = HEAP32[$19 + $20 >> 2];
      }
      $14 = $20 + $24 | 0;
      $5 = Math_fround(0.0);
      while (1) {
       block16 : {
        block14 : {
         block15 : {
          block13 : {
           if ($17) {
            if ($1 >>> 0 >= 2) {
             break block13
            }
            $0 = $20 + ($1 ? $26 : $25) | 0;
            break block14;
           }
           if (HEAPU32[$14 >> 2] > $1 >>> 0) {
            break block15
           }
          }
          if ($5 < Math_fround(2.0)) {
           break block16
          }
          $7 = Math_fround(Math_fround(1.0) / $5);
          $0 = 0;
          while (1) {
           $1 = $0 + $2 | 0;
           HEAPF32[$1 >> 2] = HEAPF32[$1 >> 2] * $7;
           $0 = $0 + 4 | 0;
           if (($0 | 0) != 24) {
            continue
           }
           break;
          };
          break block9;
         }
         $0 = ($1 << 2) + $21 | 0;
        }
        $0 = HEAP32[$0 >> 2];
        if (($0 | 0) != -1) {
         $0 = Math_imul($0, 12);
         $9 = $0 + $11 | 0;
         $4 = $0 + $10 | 0;
         $0 = 0;
         while (1) {
          $6 = $0 + $2 | 0;
          HEAPF32[$6 >> 2] = HEAPF32[$6 >> 2] + HEAPF32[$0 + $9 >> 2];
          $6 = $6 + 12 | 0;
          HEAPF32[$6 >> 2] = HEAPF32[$6 >> 2] + HEAPF32[$0 + $4 >> 2];
          $0 = $0 + 4 | 0;
          if (($0 | 0) != 12) {
           continue
          }
          break;
         };
         $5 = Math_fround($5 + Math_fround(1.0));
        }
        $1 = $1 + 1 | 0;
        continue;
       }
       break;
      };
      HEAP32[$12 >> 2] = 0;
     }
     $2 = $2 + 24 | 0;
     $18 = $18 + 1 | 0;
     if (($18 | 0) != ($8 | 0)) {
      continue
     }
     break;
    };
    $17 = 0;
    $6 = $3;
    $1 = $11;
    $4 = $10;
    while (1) {
     $16 = HEAPF32[($17 << 2) + $13 >> 2];
     if (!($16 < Math_fround(.019999999552965164))) {
      $15 = Math_fround(0.0);
      $0 = 0;
      while (1) {
       $2 = $0 + $1 | 0;
       $7 = HEAPF32[$2 >> 2];
       $12 = $2;
       $2 = $0 + $6 | 0;
       HEAPF32[$12 >> 2] = Math_fround(Math_fround(HEAPF32[$2 >> 2] - $7) * $16) + $7;
       $5 = HEAPF32[$2 + 12 >> 2];
       $2 = $0 + $4 | 0;
       $7 = HEAPF32[$2 >> 2];
       $7 = Math_fround(Math_fround(Math_fround($5 - $7) * $16) + $7);
       HEAPF32[$2 >> 2] = $7;
       $15 = Math_fround(Math_fround($7 * $7) + $15);
       $0 = $0 + 4 | 0;
       if (($0 | 0) != 12) {
        continue
       }
       break;
      };
      $7 = Math_fround(Math_fround(1.0) / Math_fround(Math_sqrt(Math_fround($15 + Math_fround(9.999999717180685e-10)))));
      $0 = 0;
      while (1) {
       $2 = $0 + $4 | 0;
       HEAPF32[$2 >> 2] = HEAPF32[$2 >> 2] * $7;
       $0 = $0 + 4 | 0;
       if (($0 | 0) != 12) {
        continue
       }
       break;
      };
     }
     $6 = $6 + 24 | 0;
     $1 = $1 + 12 | 0;
     $4 = $4 + 12 | 0;
     $17 = $17 + 1 | 0;
     if (($17 | 0) != ($8 | 0)) {
      continue
     }
     break;
    };
   }
   $22 = $22 + 1 | 0;
   if (($22 | 0) != 3) {
    continue
   }
   break;
  };
 }
 
 function trim() {
  var $0 = 0, $1 = 0, $2 = 0, $3 = 0, $4 = 0, $5 = 0, $6 = Math_fround(0), $7 = 0, $8 = Math_fround(0), $9 = 0, $10 = 0, $11 = 0, $12 = 0, $13 = 0, $14 = Math_fround(0), $15 = Math_fround(0), $16 = Math_fround(0), $17 = Math_fround(0), $18 = 0, $19 = 0, $20 = 0, $21 = 0, $22 = 0, wasm2js_i32$0 = 0, wasm2js_i32$1 = 0;
  $5 = __stack_pointer - 32 | 0;
  __stack_pointer = $5;
  $7 = HEAP32[881];
  $1 = HEAP32[261];
  if (($7 | 0) != ($1 | 0)) {
   HEAP32[881] = $1;
   (wasm2js_i32$0 = 3520, wasm2js_i32$1 = al(Math_imul($1, 12))), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
   $7 = HEAP32[261];
  }
  if (($7 | 0) == HEAP32[844]) {
   $9 = HEAP32[877];
   $18 = HEAP32[880];
   $11 = HEAP32[293];
   $21 = HEAP32[846];
   $22 = HEAP32[845];
   $19 = HEAP32[847];
   $20 = 1;
   while (1) {
    if ($7) {
     $4 = 0;
     $1 = $11;
     while (1) {
      if (!HEAPU8[$4 + $19 | 0]) {
       $2 = $4 << 2;
       $0 = HEAP32[$2 + $21 >> 2];
       $3 = HEAP32[$2 + $22 >> 2];
       block6 : {
        if (!(($3 | 0) != -1 & ($0 | 0) != -1)) {
         $2 = Math_imul($0, 3);
         $3 = Math_imul($3, 3);
         $10 = Math_imul($4, 3);
         $6 = Math_fround(0.0);
         break block6;
        }
        $10 = Math_imul($4, 3);
        $2 = Math_imul($0, 3);
        $12 = ($2 << 2) + $11 | 0;
        $3 = Math_imul($3, 3);
        $13 = ($3 << 2) + $11 | 0;
        $0 = 0;
        while (1) {
         $6 = HEAPF32[$0 + $1 >> 2];
         HEAPF32[($5 + 20 | 0) + $0 >> 2] = HEAPF32[$0 + $13 >> 2] - $6;
         HEAPF32[($5 + 8 | 0) + $0 >> 2] = HEAPF32[$0 + $12 >> 2] - $6;
         $0 = $0 + 4 | 0;
         if (($0 | 0) != 12) {
          continue
         }
         break;
        };
        $6 = HEAPF32[$5 + 12 >> 2];
        $8 = HEAPF32[$5 + 24 >> 2];
        $14 = HEAPF32[$5 + 8 >> 2];
        $15 = HEAPF32[$5 + 20 >> 2];
        $16 = HEAPF32[$5 + 16 >> 2];
        $17 = HEAPF32[$5 + 28 >> 2];
        $6 = Math_fround(Math_fround(Math_fround($6 * $8) + Math_fround($14 * $15)) + Math_fround($16 * $17)) < Math_fround(Math_fround(Math_sqrt(Math_fround(Math_fround(Math_fround(Math_fround($6 * $6) + Math_fround($14 * $14)) + Math_fround($16 * $16)) * Math_fround(Math_fround(Math_fround($8 * $8) + Math_fround($15 * $15)) + Math_fround($17 * $17))))) * Math_fround(-.75)) ? Math_fround(.5) : Math_fround(0.0);
       }
       $0 = $10 << 2;
       $10 = $0 + $9 | 0;
       $2 = ($2 << 2) + $9 | 0;
       $3 = ($3 << 2) + $9 | 0;
       $12 = $0 + $18 | 0;
       $0 = 0;
       while (1) {
        $8 = Math_fround(0.0);
        $13 = $0 + $12 | 0;
        if (!($6 <= Math_fround(0.0))) {
         $8 = Math_fround(Math_fround(Math_fround(Math_fround(HEAPF32[$0 + $2 >> 2] + HEAPF32[$0 + $3 >> 2]) * Math_fround(.5)) - HEAPF32[$0 + $10 >> 2]) * $6)
        }
        HEAPF32[$13 >> 2] = $8;
        $0 = $0 + 4 | 0;
        if (($0 | 0) != 12) {
         continue
        }
        break;
       };
      }
      $1 = $1 + 12 | 0;
      $4 = $4 + 1 | 0;
      if (($4 | 0) != ($7 | 0)) {
       continue
      }
      break;
     };
     $2 = 0;
     $1 = $18;
     $4 = $9;
     while (1) {
      if (!HEAPU8[$2 + $19 | 0]) {
       $0 = 0;
       while (1) {
        $3 = $0 + $4 | 0;
        HEAPF32[$3 >> 2] = HEAPF32[$3 >> 2] + HEAPF32[$0 + $1 >> 2];
        $0 = $0 + 4 | 0;
        if (($0 | 0) != 12) {
         continue
        }
        break;
       };
      }
      $1 = $1 + 12 | 0;
      $4 = $4 + 12 | 0;
      $2 = $2 + 1 | 0;
      if (($2 | 0) != ($7 | 0)) {
       continue
      }
      break;
     };
    }
    $1 = $20;
    $20 = 0;
    if ($1) {
     continue
    }
    break;
   };
  }
  __stack_pointer = $5 + 32 | 0;
 }
 
 function smooth($0, $1, $2, $3) {
  $0 = $0 | 0;
  $1 = $1 | 0;
  $2 = $2 | 0;
  $3 = $3 | 0;
  var $4 = 0, $5 = 0, $6 = 0, $7 = 0, $8 = 0, $9 = 0, $10 = Math_fround(0), $11 = Math_fround(0), $12 = Math_fround(0), $13 = 0, $14 = 0, $15 = 0, $16 = 0, $17 = 0, $18 = Math_fround(0);
  $14 = __stack_pointer - 16 | 0;
  $6 = HEAP32[261];
  if ($6) {
   $5 = Math_imul($6, 3);
   $7 = $5 >>> 0 <= 1 ? 1 : $5;
   $4 = HEAP32[882];
   $8 = HEAP32[877];
   $5 = $2;
   $9 = $3;
   while (1) {
    HEAPF32[$5 >> 2] = HEAPF32[$8 >> 2];
    HEAPF32[$9 >> 2] = HEAPF32[$4 >> 2];
    $8 = $8 + 4 | 0;
    $5 = $5 + 4 | 0;
    $4 = $4 + 4 | 0;
    $9 = $9 + 4 | 0;
    $7 = $7 - 1 | 0;
    if ($7) {
     continue
    }
    break;
   };
  }
  if ($1) {
   $5 = Math_imul($6, 12);
   $3 = $5 + $3 | 0;
   $5 = $2 + $5 | 0;
   $9 = 0;
   $15 = HEAP32[284];
   while (1) {
    $4 = ($9 << 3) + $0 | 0;
    $6 = Math_imul(HEAP32[$4 + 4 >> 2], 12);
    $8 = $6 + $15 | 0;
    $6 = $2 + $6 | 0;
    $4 = Math_imul(HEAP32[$4 >> 2], 12);
    $7 = $4 + $2 | 0;
    $10 = Math_fround(HEAPF32[$6 + 4 >> 2] - HEAPF32[$7 + 4 >> 2]);
    $11 = Math_fround(HEAPF32[$6 >> 2] - HEAPF32[$7 >> 2]);
    $12 = Math_fround(HEAPF32[$6 + 8 >> 2] - HEAPF32[$7 + 8 >> 2]);
    $18 = Math_fround(Math_fround(Math_fround(Math_fround(HEAPF32[$8 + 4 >> 2] * $10) + Math_fround(HEAPF32[$8 >> 2] * $11)) + Math_fround(HEAPF32[$8 + 8 >> 2] * $12)) * Math_fround(.25));
    $13 = $4 + $15 | 0;
    $12 = Math_fround(Math_fround(Math_fround(Math_fround(HEAPF32[$13 + 4 >> 2] * $10) + Math_fround(HEAPF32[$13 >> 2] * $11)) + Math_fround(HEAPF32[$13 + 8 >> 2] * $12)) * Math_fround(.25));
    $10 = Math_fround(0.0);
    $4 = 0;
    while (1) {
     $16 = $4 + $8 | 0;
     $17 = $4 + $13 | 0;
     HEAPF32[$4 + $5 >> 2] = Math_fround(Math_fround(HEAPF32[$4 + $6 >> 2] + HEAPF32[$4 + $7 >> 2]) * Math_fround(.5)) + Math_fround(Math_fround(Math_fround($18 * HEAPF32[$16 >> 2]) - Math_fround($12 * HEAPF32[$17 >> 2])) * Math_fround(.6200000047683716));
     $11 = Math_fround(HEAPF32[$16 >> 2] + HEAPF32[$17 >> 2]);
     HEAPF32[($14 + 4 | 0) + $4 >> 2] = $11;
     $10 = Math_fround(Math_fround($11 * $11) + $10);
     $4 = $4 + 4 | 0;
     if (($4 | 0) != 12) {
      continue
     }
     break;
    };
    $10 = Math_fround(Math_fround(1.0) / Math_fround(Math_sqrt(Math_fround($10 + Math_fround(9.999999960041972e-13)))));
    $4 = 0;
    while (1) {
     HEAPF32[$3 + $4 >> 2] = HEAPF32[($14 + 4 | 0) + $4 >> 2] * $10;
     $4 = $4 + 4 | 0;
     if (($4 | 0) != 12) {
      continue
     }
     break;
    };
    $3 = $3 + 12 | 0;
    $5 = $5 + 12 | 0;
    $9 = $9 + 1 | 0;
    if (($9 | 0) != ($1 | 0)) {
     continue
    }
    break;
   };
  }
 }
 
 function space($0) {
  $0 = $0 | 0;
  return al($0) | 0;
 }
 
 bufferView = HEAPU8;
 initActiveSegments(imports);
 function __wasm_memory_size() {
  return buffer.byteLength >> 16;
 }
 
 function __wasm_memory_grow(pagesToAdd) {
  pagesToAdd = pagesToAdd | 0;
  var oldPages = __wasm_memory_size() | 0;
  var newPages = oldPages + pagesToAdd | 0;
  if ((oldPages <= newPages) && (newPages < 65536)) {
   if (oldPages < newPages) {
    var newBuffer = new ArrayBuffer(newPages << 16);
    var newHEAP8 = new Int8Array(newBuffer);
    newHEAP8.set(HEAP8);
    HEAP8 = new Int8Array(newBuffer);
    HEAP16 = new Int16Array(newBuffer);
    HEAP32 = new Int32Array(newBuffer);
    HEAPU8 = new Uint8Array(newBuffer);
    HEAPU16 = new Uint16Array(newBuffer);
    HEAPU32 = new Uint32Array(newBuffer);
    HEAPF32 = new Float32Array(newBuffer);
    HEAPF64 = new Float64Array(newBuffer);
    buffer = newBuffer;
    bufferView = HEAPU8;
   }
   return oldPages;
  }
  return -1;
 }
 
 return {
  "memory": Object.create(Object.prototype, {
   "grow": {
    "value": __wasm_memory_grow
   }, 
   "buffer": {
    "get": function () {
     return buffer;
    }
    
   }
  }), 
  "mark": mark, 
  "release": release, 
  "setup": setup, 
  "ptr": ptr, 
  "normals": normals, 
  "prepare": prepare, 
  "hems": hems, 
  "rings": rings, 
  "hemOf": hemOf, 
  "step": step, 
  "grab": grab, 
  "press": press, 
  "pinHere": pinHere, 
  "pinLift": pinLift, 
  "still": still, 
  "watch": watch, 
  "covered": covered, 
  "tuck": tuck, 
  "trim": trim, 
  "smooth": smooth, 
  "space": space
 };
}


export const make = () => { const e = asmFunc({}); return e; };
