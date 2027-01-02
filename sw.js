// V29 · 每个安装路径独占两份缓存。清单只包含本游戏的文件，绝不碰账号存档。
// 新 HTML 用修订号隔离，字典、程序、图标、语音全部按内容命名，换版复用未变化的文件。
'use strict';
const catalog={"core":[["icons/icon-192.72a18df3b74e1b5a.png",54062,"72a18df3b74e1b5a7a1b7cad893742f75b9de5b7d79010b3c49062ff4f0233c2","image/png"],["icons/icon-512.1778ea94673ec091.png",292107,"1778ea94673ec0918f28f92b7fc501f416677eaf7237dc58e69bc70ece74892c","image/png"],["icons/maskable-512.54c36ce5aa8ad333.png",210503,"54c36ce5aa8ad333f093927054909b6172e1d98328f78266bbc274df17a65daa","image/png"],["icons/apple-180.0d334b07d6355b1f.png",48496,"0d334b07d6355b1ff367d3e461469e65286a03958409edfe65d814bbad362982","image/png"],["icons/favicon-32.4d79bc280877b8e5.png",2652,"4d79bc280877b8e5e1e593d2b577797d92ce3d368cd491cb96252002ed22c6a4","image/png"],["app.17f81854c2f04f72.webmanifest",654,"17f81854c2f04f72019b3255d3256ce6f2170bc66b21003425d0791a2f42dd94","application/manifest+json;charset=utf-8"],["assets/credits.1f0a02c744b8a6b9.txt",14724,"1f0a02c744b8a6b97e0f2b1c41e761df5a5b92c5d4047c66e43e3e8f288a71ff","text/plain;charset=utf-8"],["banks/toefl.c6e8f04aa92476bf.bin",385986,"c6e8f04aa92476bf540eb5366c0bf545913bec7314e932c3c5ff42efd45167d9"],["banks/extra.f2293eacd79ebc73.bin",346003,"f2293eacd79ebc733b35e6844286b7745124fc5fc7263f2e22d3624ca566a99c"],["banks/cet4.6e79b0cb652edd13.bin",10883,"6e79b0cb652edd134907d380b4c64b4cb5a764f242c5d1708479bf5c5ea4daee"],["banks/cet6.45a41de30c4d1752.bin",9701,"45a41de30c4d1752483663fc9334b898817ba7ff776153913996819daefdbfaa"],["banks/sat.d641d592e5defe34.bin",11222,"d641d592e5defe34444988a576666dd0df7a8d11d026cb7c7a9ccc08561227a8"],["banks/gre.cc875255b3dc2654.bin",24812,"cc875255b3dc26540d4abe022fd272f15fe375b461047bfc813423a7b794c6c8"],["banks/usage.0898a4f5cdbf9f52.bin",418678,"0898a4f5cdbf9f520507783e5d0a75ec08344fd5fb50cac2a7224ed9821fbf40"],["banks/reading.1b2e4aeff8cff181.bin",170718,"1b2e4aeff8cff181825d277fcf44b40766fa6f4e7b66c9cd22916f9ddbd88345"],["banks/learning.200fe586c5ca7db7.bin",177431,"200fe586c5ca7db7efe1b0d9d7e2aab84dc29831987df82a7be932dab95b0c9e"],["banks/sounds.12377fa6d2f20713.bin",183131,"12377fa6d2f207130d31cf7ace46eb6a1205e46d88ef130c8f58b572f29eea55"],["banks/cheers.a89cac37c39b23af.bin",217578,"a89cac37c39b23af18e8cd9b84015434b646d4e98982f963af52aeba0018007a"],["assets/duel30.53f812326fa83f55.bin",62266,"53f812326fa83f5555d6ae29617ab3237262d9c63209e694f93fa05a0634ba45"],["assets/tips29.5538ba91569b8a48.bin",1317486,"5538ba91569b8a487f02e5362afd2cd022d5f6c571aa85f4748784186ce2ff7f"],["assets/orchestra33.cb935303ba9f0553.bin",4371031,"cb935303ba9f0553ef45b7604b044e8bd7322a02186bd30d60360485abd262c4"],["assets/effects33.5f02b95dda48d60f.bin",362698,"5f02b95dda48d60ff93d67093d64cb30e05ee4c8d8f2636c31f7ef7a67be45b5"],["assets/studio33.8d0a88134c87c06e.bin",6883813,"8d0a88134c87c06ea0cc4573541e4d7678bde1a88747f35fe62a3c6054a78bda"],["assets/game.be082406397ad67c.js",1075003,"be082406397ad67c04609c05c09a2192fbd0aeb9f08a0a74195e1ca1fa11d2b5","text/javascript;charset=utf-8"]],"voice":[["audio/speech-000.8e6b174e4c496688.bin",633666,"8e6b174e4c496688b5fa5363e8d06eebae16747e223327bf699d81a5a5e61102"],["audio/speech-001.6a90d1f1bb5076d2.bin",637450,"6a90d1f1bb5076d20687d73a4a1bb2b7809f3b30f9d28458fed73cdbf07ae493"],["audio/speech-002.be26b876eea5953b.bin",629396,"be26b876eea5953b4ccf84f851ecb9c4f30d62b639de14161f6616aa12bcbd0d"],["audio/speech-003.dc03e1583ca11a54.bin",634196,"dc03e1583ca11a540a4aaa1a77971c0ca9a0ac8346262d0b3fd9493f672de025"],["audio/speech-004.b624fd66c65e8b44.bin",634532,"b624fd66c65e8b4460370735f5265957837f96c1ff5d13198069ec71c56d241d"],["audio/speech-005.3d2b60c5dbf72a84.bin",636232,"3d2b60c5dbf72a84cefa3a22c598b85d422b56d8ff8ea301a9ddf294974fcc74"],["audio/speech-006.5a33ccd303266a36.bin",632339,"5a33ccd303266a3623a02b87a23db2008fa1050ca39cdc656dc9aadcf5c983e2"],["audio/speech-007.95f407ad714efb67.bin",634439,"95f407ad714efb672d37905470c9d0bad102e1019a115ba981f087e2720ceba6"],["audio/speech-008.8247e6eef0ab6419.bin",634185,"8247e6eef0ab641910502353d1b7cc1839f44db219eaefd9eec7739565e11a83"],["audio/speech-009.b14199261b8304eb.bin",634410,"b14199261b8304eb13108b682d46d6630da9cab5bc7346c00b075e5ec6c4f0fe"],["audio/speech-010.e1a6085fc720d3b2.bin",633986,"e1a6085fc720d3b238d5f168831c725354376ac7bda5a707af92b42f78b0558f"],["audio/speech-011.6650a678bb3b12b0.bin",626306,"6650a678bb3b12b051f778175fc8ae838f018b9ed389d2c6f193b4a5f8a89f55"],["audio/speech-012.fcc0e7a1e4fb9e4d.bin",634016,"fcc0e7a1e4fb9e4d3cf475e15ddc6addc4318d66941408b9ff75db8de1a1e5ef"],["audio/speech-013.81b0c99d64ac5648.bin",631963,"81b0c99d64ac564879e29ef236313c958556ff6287f4c42b57117a4ad4b579a3"],["audio/speech-014.3ab3103f2e6d97a5.bin",626385,"3ab3103f2e6d97a5b3bde7e1449005731b0514d980b5e0a17fbc0e14c17d3575"],["audio/speech-015.ef12eaf362528628.bin",632766,"ef12eaf362528628de77d98404cf5b1c5231ba5feff8c0813ecc71c654181f92"],["audio/speech-016.6832d727b95fe3b1.bin",634179,"6832d727b95fe3b1ce87cc3aaffc2e5d7906bfa62ac6d1db8a2a8d6e938cef17"],["audio/speech-017.6e6a949dcf3cc8c9.bin",633493,"6e6a949dcf3cc8c9c468d0137035534337f73f0a6efee0a296c22574e117f842"],["audio/speech-018.fae036c06a6be7ff.bin",630470,"fae036c06a6be7ff72b6f53439e4184371bec084b224e2f372d80a3090a2d160"],["audio/speech-019.fbe4a0f14507e97b.bin",631630,"fbe4a0f14507e97b221873a530ae3af8a47d9d58b780cfc6fe4a97cfec82d688"],["audio/speech-020.13bc690b019603d1.bin",634400,"13bc690b019603d14c1d73b9bc8f65a803c52254f80f595df16c69350bfbec30"],["audio/speech-021.39ea37ae3017e681.bin",630471,"39ea37ae3017e681ebb2baa827da83853776794bdbc2e1f88c7c3b4a3238e797"],["audio/speech-022.e9b55295a2c8c7f0.bin",632940,"e9b55295a2c8c7f0dd7342501dab554ab23b4f7ac46e35a44825df8f902e38d5"],["audio/speech-023.82a6f40ad0596f95.bin",634927,"82a6f40ad0596f959f50c689c6290b3baf9ac183d69e21f0cd220c996f45b51f"],["audio/speech-024.6e9bbb2f5e8b063b.bin",633876,"6e9bbb2f5e8b063b355fa0e05db4a45e447bbb3bfbfebb2d4889cd1f288eca12"],["audio/speech-025.c1084ebb3052911c.bin",636021,"c1084ebb3052911cbd1025b9db7f49fbf1e8205bdc9ce16d91dcc3d27f4ef25f"],["audio/speech-026.c691953ea0458cd3.bin",636528,"c691953ea0458cd3fbf45c6b5b5c4c63ad6d9f1955b6402c390fe15af76cf942"],["audio/speech-027.ec569f17f02f725c.bin",631478,"ec569f17f02f725ce7fcf94eae2648d81081c8df8b1bb9f99672521742ffe07c"],["audio/speech-028.a42eb5bff48219ee.bin",633246,"a42eb5bff48219eeaff4f1a5d32833ad01a1430c029e87335446c6e0260b59a0"],["audio/speech-029.e109add2166d5795.bin",634663,"e109add2166d5795881b27633bdc508f6e835b3556d4f4d3b923a6f8fa5582a0"],["audio/speech-030.f25ed7be342b4dd3.bin",634363,"f25ed7be342b4dd3b6da9ce7b07dd791b4e81f8bda6f35f587708d808bb953bb"],["audio/speech-031.7882a9e92de3b410.bin",634218,"7882a9e92de3b4107151d2b7fc4b318a90eb1fdf47dffdef12439cdb823a2824"],["audio/speech-032.d3050284f5e1f49d.bin",633264,"d3050284f5e1f49d50f93f0909796307b8a57749c04645a19a61cec594e64416"],["audio/speech-033.38520ac832866c63.bin",634302,"38520ac832866c63983f693eed56408483c810aa50427ee6a9806f78cec8f5f7"],["audio/speech-034.cc4800bee75d0903.bin",630788,"cc4800bee75d0903d84df87d01d3c0d9567c87b2c4e700784e5bfb19a77dd8d3"],["audio/speech-035.9578baeb794ad412.bin",633002,"9578baeb794ad412b41760f9837aafce4c3631b75297587c252a7fe4913f656b"],["audio/speech-036.e8ce0b8dfc4bfc74.bin",629588,"e8ce0b8dfc4bfc742cdf77385ba24e398639d2a8753b68fe449008edeb48fc43"],["audio/speech-037.e4cc1ae873ed733f.bin",636898,"e4cc1ae873ed733fa153c60b87e0b1d754a7f11c80040f012fce2c372b5a981d"],["audio/speech-038.513c1a7599d5361e.bin",636541,"513c1a7599d5361ea81b60a160adf598e7ef5dae00056e975aae6b2e1ff32c65"],["audio/speech-039.df9dabcddfa57569.bin",632340,"df9dabcddfa575694d47f8ee4d7a1a877b7f241068efee2aefb779035bf81bd5"],["audio/speech-040.c8cf8b72a77d2ddd.bin",628633,"c8cf8b72a77d2dddee4072c74baf209173e9f819a7f1d5079148d0f15cd1c5c8"],["audio/speech-041.7d32ba8c6f92f438.bin",636742,"7d32ba8c6f92f438e3dd6473e0502dd87a9480f8ffa913bb82b8d88d01aec1cf"],["audio/speech-042.b93a88c1c7e5d357.bin",627722,"b93a88c1c7e5d357452ef8f1c16dff6666e1a9938b8404535c2ea90c40348313"],["audio/speech-043.b4c556695bde0242.bin",627006,"b4c556695bde0242b64e8c280a1ae4e5a43c16a2db7f6e8d7ecba37f943f9808"],["audio/speech-044.b9194450b93d78f2.bin",634359,"b9194450b93d78f2cadbb0b3ed8c45a6115a852b3e400b57b957f4fef795779a"],["audio/speech-045.cfcee990d8d3f8fe.bin",625406,"cfcee990d8d3f8fe51366fc608d2b3be801a4ac7cd286b565ba78a46426d04ea"],["audio/speech-046.b91c86eaa0a933b8.bin",625215,"b91c86eaa0a933b8bc12ac9e00a9fd954a9d3234871179bbe71e8aeb13eb7fbe"],["audio/speech-047.407d737da521f971.bin",627099,"407d737da521f97181a28fcc9c3a884c1d99e2c86c6c8ef9eea3cf3e55ab7030"],["audio/speech-048.cc8f39a623b9fa6c.bin",633615,"cc8f39a623b9fa6cdcd97e7f875f9fd6b2929275a17caf065cb6fae950fc391b"],["audio/speech-049.db3d54c88f94bf15.bin",634164,"db3d54c88f94bf157c1d40a62b35d331d7bfc3dcafa7ac4d5af72297534f2ee9"],["audio/speech-050.0c01f20858004b20.bin",625145,"0c01f20858004b20498d6eeefc7fff184bb452052e2e3a48c21ce7ac3925eed6"],["audio/speech-051.a452d63ea0f90dff.bin",629873,"a452d63ea0f90dff7b51c05a2513e68f58a7abb7193d6266648d49a0de8a23e5"],["audio/speech-052.0c033a6de420192f.bin",628460,"0c033a6de420192f3c37339067fde32711fa023d9b836db1cbf78938ffeb5349"],["audio/speech-053.dac0e776dffb34da.bin",631333,"dac0e776dffb34da3d664a22c00d4e05789b966361ce63b8eaa4accca8b9edb6"],["audio/speech-054.fce734a7b8d0afcf.bin",628882,"fce734a7b8d0afcf1de64d72c0374bfda19ec46bd1d615f18e5a6c655d964060"],["audio/speech-055.10985fde7c7e3045.bin",630084,"10985fde7c7e3045f01fe02cd81b642b9686b332997d63fb7f7e384a7846cc24"],["audio/speech-056.e10d0178b5572458.bin",630996,"e10d0178b557245850f60bd0300ae5ec1c68acc10c7a26e863b357d879af0177"],["audio/speech-057.9f85ce2d32b6eb07.bin",619057,"9f85ce2d32b6eb07d8cba1d4661e4c0de0e16b23cd76bd256990583dc79cef33"],["audio/speech-058.4120a6ea88d3198b.bin",627317,"4120a6ea88d3198b6278e367977e68dfe4b269ae4f87201355ac48e74a6bff92"],["audio/speech-059.ac8fff7d848997de.bin",628782,"ac8fff7d848997de03b1731d0ef4eed2f2b79d06d0a6b3e7da7d80218ecc0a66"],["audio/speech-060.15a505ee3247fc8f.bin",622753,"15a505ee3247fc8fae365cd532d0c62210e10fc6f31c12435344b091e1b5314b"],["audio/speech-061.149165a7b87661dd.bin",617816,"149165a7b87661ddbdb2e841c2771d7e1187d349b19861b87faad1ae5345fea6"],["audio/speech-062.06fab5c3aa0018f1.bin",626101,"06fab5c3aa0018f1d45187e1413240e5b0dcec997fbf6242c3dbbb0727c63248"],["audio/speech-063.0f4b8b4424b804ec.bin",628709,"0f4b8b4424b804ec8cd66820144aa27057ef3265ebe25f5219f8b14c8c0d0b4f"],["audio/speech-064.23dd1399aced1ac2.bin",624211,"23dd1399aced1ac28ce8b0c4e2e35a9670d5c0a6e5dfb73dc96a5ff7d62af73c"],["audio/speech-065.d8fcbabbfecf24e1.bin",626630,"d8fcbabbfecf24e1927cfb9d13fce1d43597c2895618617129bc7128f8211083"],["audio/speech-066.bd8ab5e901089184.bin",629344,"bd8ab5e9010891841df937bb48e942349abec9532ea395f930cccad2eea780c9"],["audio/speech-067.324e2b1342ee0cf8.bin",627402,"324e2b1342ee0cf8d5477b9c32dbaa8f4abcf85d55666a0662b9282c7db831d1"],["audio/speech-068.c2dda441a5333292.bin",623459,"c2dda441a533329229a7e399a1fd3a3d1c9398e27bf2eedc5014c95837617a21"],["audio/speech-069.b2f3305b24bde1a1.bin",632298,"b2f3305b24bde1a1617c71aa215db08b9895fe8d3658fc7845afaec46e4e7926"],["audio/speech-070.104ad839bf2351a3.bin",631796,"104ad839bf2351a38f8df48fbcb8290ae5bb0783db33d0fd60711f129c693b65"],["audio/speech-071.e13ebf9e71d9c835.bin",625217,"e13ebf9e71d9c8356322e18d83d1a103e8ec48a6b50ead2def14799648d0ad58"],["audio/speech-072.d4647cf68d9da964.bin",625305,"d4647cf68d9da964350c7ca910257fec8397d7774fa368495f89f1dedcd10860"],["audio/speech-073.8c16c4187a8f8513.bin",629516,"8c16c4187a8f8513023d9cde9e0823e165fa2fe066a5f6d4c907c4d71e1e7b7d"],["audio/speech-074.2ca53e7c5abda6f9.bin",632097,"2ca53e7c5abda6f95cff9bab385c162639d2d9f4de66385d1af132d587d550b0"],["audio/speech-075.7f33a8e6d59e6d2a.bin",629278,"7f33a8e6d59e6d2a38c8a606c616defcf43ca5d2984f12aebfa2733d353b4a7f"],["audio/speech-076.8b17a6a8a661836c.bin",632348,"8b17a6a8a661836c06a3ead579d4aac7a3e53cc53e18865b4697c1e3c4857b10"],["audio/speech-077.b574a4ead1bc4c32.bin",630837,"b574a4ead1bc4c3295341c04c0a72602e234887ffe6d135261262fd982548f1a"],["audio/speech-078.5ce6e4792be6b771.bin",632092,"5ce6e4792be6b7711ea99439a7ed4c8fd3f736479db9fab26b1fe5c440cc8633"],["audio/speech-079.5fee7e5c023988e5.bin",631406,"5fee7e5c023988e5d0c7d358d43072fd798cb2e8ae9684e12cc620841fdcc6a1"],["audio/speech-080.9d4c22062bcf56a9.bin",624067,"9d4c22062bcf56a91c05ca643a812d8286f353e7195f685ca835ac17b4915893"],["audio/speech-081.58fde22fcbc3ff33.bin",627368,"58fde22fcbc3ff33357a542d19f21be97dc4b27b271513b6f4eb2770d2397f18"],["audio/speech-082.7b108a6f141d88e0.bin",625506,"7b108a6f141d88e033210caffadfa556af8932b17b6748c2bd0d652c6fd48003"],["audio/speech-083.af483c7334eb41ec.bin",625325,"af483c7334eb41ecc59d66242364373519f918b4a964e55bd1ef0c4049a6059a"],["audio/speech-084.4a58fa13129b232e.bin",632988,"4a58fa13129b232e11f521714f6048475a2bded2878a7981e4d6e3aafb920b95"],["audio/speech-085.1d15704ba98eec3a.bin",626648,"1d15704ba98eec3aee2aab9e66d637de057d0434e4ff36ed58ac342d7d2a433c"],["audio/speech-086.71cf23e339d36247.bin",631426,"71cf23e339d3624765a85c2456b0bf6652ccfdb5e14e2556c5d228d77c218515"],["audio/speech-087.d80d32b51bfe1409.bin",630913,"d80d32b51bfe1409e9e7f6bb62790f9947f8efdf2449d1db2e3bb89c5bad247d"],["audio/speech-088.c41c579788ae860e.bin",619648,"c41c579788ae860ed5cc7d0cb8968e57e3a50172d4114399db296b148d51e83b"],["audio/speech-089.2b3abd45a0889390.bin",631598,"2b3abd45a0889390e1df0053cfbf8f23f72a641fb35a97f0650005d7d60ddd37"],["audio/speech-090.47bdb6f07c16436e.bin",624470,"47bdb6f07c16436e9ee860b634dfa9d958790305048561ee80e70fe4aba07a67"],["audio/speech-091.3001827bba51afb2.bin",627747,"3001827bba51afb23183234ffbdaf63a857d85e23c7dfc67d246977afee4b0cd"],["audio/speech-092.9ffa0b5d074369aa.bin",629503,"9ffa0b5d074369aa2693794bb907d8fcd8773c093951c75528239d80dcf57fc8"],["audio/speech-093.9b72fb7e54a5f1ba.bin",631122,"9b72fb7e54a5f1ba47e7841f230531cdd0bf93b49a3f114d64b86beb395be02b"],["audio/speech-094.75b96037e0bc4941.bin",620199,"75b96037e0bc49418236f5b62979456c78512928e0b830a160fe451893501d53"],["audio/speech-095.b505c25dafd76562.bin",629765,"b505c25dafd76562b546dcc7563a8fe94e283fd5043a9e8dee580aecb706082d"],["audio/speech-096.0f322ec070981250.bin",630822,"0f322ec07098125025296b4e8e8150616eb8efb50be473a94024dc26562cfaef"],["audio/speech-097.3f3efc851d6f8d79.bin",626491,"3f3efc851d6f8d790a810e5fcda51b6bdc98be615dae45a2d431c1d3bc19c1b5"],["audio/speech-098.843979997c6a7cf6.bin",623873,"843979997c6a7cf6801c1fb4b955c5a70bf5e5892e37b5664fa72aa998234e40"],["audio/speech-099.4641796ea253402c.bin",632431,"4641796ea253402ca29ea6ae65d7b2a5cb7b6186b13e5d6902ec12170f5c8c7a"],["audio/speech-100.d5622b5d66c9b3b8.bin",627392,"d5622b5d66c9b3b825cb64e4573141bf934c572258b10f430f989db760265ad3"],["audio/speech-101.edfa6c7358e2de82.bin",631511,"edfa6c7358e2de8245a503e44658796709e8b6452d82fdf298cd7436821099bc"],["audio/speech-102.9ef2e2ff41b8cadc.bin",624280,"9ef2e2ff41b8cadc8d9916c1a538d886ff3d81dde03bde44d233192ce775ab87"],["audio/speech-103.7996ed16f3ce1b8b.bin",627816,"7996ed16f3ce1b8b0822b89ec08c8f5626ed4ed452ff919ba23e841361254f79"],["audio/speech-104.7a313b9c8947938c.bin",619944,"7a313b9c8947938cb3251b46f9f204d4c0dd5ea05956a08cbaafd1b30985a95c"],["audio/speech-105.8f2ea42a413ea5f2.bin",627096,"8f2ea42a413ea5f29816dfd2c228df76450cb1a0adb7baf2149e277cfcbb6f5e"],["audio/speech-106.a97985bc08461272.bin",626580,"a97985bc08461272c52b6cf0a2a15e20d7b3dc85a4107b2f029ad4008b3062fc"],["audio/speech-107.a3b7c2c746f67dff.bin",628391,"a3b7c2c746f67dffc42275327b32e51b480ada337b01e135ca0ae1330527c3fa"],["audio/speech-108.87923c7193c40507.bin",633130,"87923c7193c4050734cc5951f5e2c35a8c2089258eb15d951c27397d835744e2"],["audio/speech-109.9f3349e8e9763563.bin",155422,"9f3349e8e976356300dc195ac5707efa715b1f2c20652b087256eb913c93907b"],["audio/speech-110.7d2b66e1dce794b5.bin",638205,"7d2b66e1dce794b5d6c6fbfff172da0b328d9f36114ac685e84f8e8f1d84f56a"],["audio/speech-111.bf51fd27768844e9.bin",633988,"bf51fd27768844e954f570a932326dc433841d4c8f9001a14b73fd4f6de2d3da"],["audio/speech-112.ed52ce98c1107570.bin",635812,"ed52ce98c1107570ddcbc00d6f258c2ae73a1a0f7dd17a4e0f110be3cc11e99e"],["audio/speech-113.fd5705c42f7b059a.bin",635763,"fd5705c42f7b059a4d537b1c402957356abaecb95bd5262ea735b4bd1f0ff93b"],["audio/speech-114.1a3761afa04de35a.bin",636248,"1a3761afa04de35afb20b9c33f98361a5f8baae343dc160188e0405d2e46fb92"],["audio/speech-115.2f198757216187ac.bin",634687,"2f198757216187acfdd4ca875fc044bd70d727df0221d87b8344ff0d416ef09a"],["audio/speech-116.93a717b7edde67fd.bin",634860,"93a717b7edde67fd6dec2e60347d4a20418cea4e34387364c1d797e92b19d450"],["audio/speech-117.351a81f449a26f98.bin",637521,"351a81f449a26f9879df1be7db95e82494d223917d2087c4c6fe7ecd0b9099b3"],["audio/speech-118.d1042478277e250d.bin",634998,"d1042478277e250d7552d2aebdcb5c47ff3969a74b944f2aab978de9507a6dad"],["audio/speech-119.9fd7882fddb1d17a.bin",635168,"9fd7882fddb1d17ae8f3ef3570dbf7dc13a5e90adf344a491509237017ec24e2"],["audio/speech-120.2fa262347c10dcaa.bin",636099,"2fa262347c10dcaa3b921ed2fff7e62f88089829eca50f947a65382596ed4e3c"],["audio/speech-121.8a6a135148aa7e1e.bin",638279,"8a6a135148aa7e1e8e3f63f5bb62b388c012821e011ff43557b5474367fafde2"],["audio/speech-122.8a1c7a1ba8bad3d0.bin",636182,"8a1c7a1ba8bad3d094f401b2e02254c6a27156e2502256db523bac5f16c2294b"],["audio/speech-123.f798f1ae5d23cf3e.bin",635320,"f798f1ae5d23cf3eda8c7b6b8fcac53ec18f95dff5b2de06a83d13bf787b6552"],["audio/speech-124.64782c0df6101345.bin",635006,"64782c0df61013458402064bfe25b0a0c2e279b6827370a2c8e59689c8a50ec3"],["audio/speech-125.8732dc16c9fb2007.bin",636449,"8732dc16c9fb2007178a150a61d220a2cfb09743c68f9af0f31bbe0366b26d60"],["audio/speech-126.329d56ee429d0a79.bin",636340,"329d56ee429d0a79198cd698ee1f196655cb88ccb0fdcbc332728bdecd300164"],["audio/speech-127.2033356c929f1a5d.bin",635460,"2033356c929f1a5ddccaa19edb39dcc484aedb74c2472451e661d16223ad60d9"],["audio/speech-128.30c149fa38b3c834.bin",636411,"30c149fa38b3c834db64ebb48e12448c75b49cee35841afb9c0a6da1f4bce37e"],["audio/speech-129.2f9b2e030a79b0c0.bin",636532,"2f9b2e030a79b0c088b43e2f6a64bcc7b4aabe24f1ab4ae571ca6eff925689e8"],["audio/speech-130.7b189a103b95c3fe.bin",637164,"7b189a103b95c3fe5525f612d8554385002049b87ff129d7ecd2b64ddc6628c8"],["audio/speech-131.56a76caac5a016ff.bin",634832,"56a76caac5a016ff16cb29f58e584a4cb8548cc01a943240b66a7b0ae9d13c38"],["audio/speech-132.e1e0f04a9573e0cb.bin",250020,"e1e0f04a9573e0cb4c59a819bcdbea1da348f6c577a664b4be15a4a753342e68"]],"rev":"49071a61ae06887f","page":["./",101454,"7fcb7efdf133974e59a394f08aa9fe10450bacd4db0b2efbcdf51b059a7e75ea","text/html;charset=utf-8"],"parallel":6,"retries":2,"retryMs":520};
const root=self.registration.scope;
const base='VocabRunner@'+root;
const coreName=base+'|core',audioName=base+'|voice';
const absolute=path=>new URL(path,root).href;
const indexKey=absolute('__vocab_shell__/'+catalog.rev);
const shell=catalog.page;
const core=new Map(catalog.core.map(a=>[absolute(a[0]),a]));
const voice=new Map(catalog.voice.map(a=>[absolute(a[0]),a]));
const activeRequests=new Map();
const home=url=>url.origin===self.location.origin&&[new URL(root).pathname,new URL('index.html',root).pathname].includes(url.pathname);
const sum=a=>a.reduce((v,r)=>v+r[1],0);
async function digest(data){
  const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',data));
  return Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');
}
async function fetchOnce(row,retrying){
  const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),30000);
  try{
    // 带内容指纹的脚本和图标可复用本次启动的浏览器缓存，仍逐字节校验。首页、语音和重试直接联网。
    const reuse=!retrying&&row!==shell&&core.has(absolute(row[0]));
    const res=await fetch(absolute(row[0]),{credentials:'same-origin',cache:reuse?'default':'no-store',signal:ac.signal});
    if(!res.ok||res.type==='opaque')throw Object.assign(Error('下载未成功'),{retry:res.status===408||res.status>=500});
    const bytes=await res.arrayBuffer();
    if(bytes.byteLength!==row[1]||await digest(bytes)!==row[2])throw Object.assign(Error('资源不完整 '+row[0]),{retry:false});
    // 使用浏览器解压后的内容。CDN 的压缩响应头、Cookie 和临时跳转不应写入离线缓存。
    const headers=new Headers({'Content-Type':row[3]||'application/octet-stream','Content-Length':String(bytes.byteLength)});
    for(const name of ['Content-Security-Policy','Referrer-Policy','X-Content-Type-Options','Permissions-Policy']){
      if(res.headers.has(name))headers.set(name,res.headers.get(name));
    }
    return new Response(bytes,{status:200,headers});
  }finally{clearTimeout(timer)}
}
async function fetchVerified(row){
  for(let i=0;;i++){
    try{return await fetchOnce(row,i>0)}
    catch(e){
      if(i>=catalog.retries||e.retry===false||self.navigator.onLine===false)throw e;
      await new Promise(done=>setTimeout(done,catalog.retryMs*(i+1)));
    }
  }
}
async function getFile(cache,key,row,required=true){
  const found=await cache.match(key);
  if(found&&Number(found.headers.get('content-length'))===row[1])return found;
  if(!activeRequests.has(key)){
    const job=fetchVerified(row).then(async res=>{
      try{await cache.put(key,res.clone())}catch(e){if(required)throw e}
      return res;
    }).finally(()=>activeRequests.delete(key));
    activeRequests.set(key,job);
  }
  return (await activeRequests.get(key)).clone();
}
async function tabs(){
  return (await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(c=>home(new URL(c.url)));
}
async function tell(info){for(const page of await tabs())page.postMessage({...info,rev:catalog.rev})}
async function install(){
  const cache=await caches.open(coreName),sound=await caches.open(audioName);
  const list=Array.from(core,([key,row])=>[cache,key,row]);list.unshift([cache,indexKey,shell]);
  // 旧版标记为完整离线时，也要先把本次变更的声音文件备齐，才能允许切换版本。
  if(await sound.match(absolute('__vocab_complete__'))){
    const known=new Set((await sound.keys()).map(x=>x.url));
    for(const [key,row] of voice)if(!known.has(key))list.push([sound,key,row]);
  }
  const total=sum(list.map(e=>e[2]));let got=0,next=0,failure=null;
  const worker=async()=>{
    try{
      while(!failure&&next<list.length){
        const [where,key,row]=list[next++];
        await getFile(where,key,row);
        if(!failure){got+=row[1];await tell({type:'preparing',got,total})}
      }
    }catch(e){failure=e}
  };
  // 所有在途任务退出后才通知失败，避免迟到的进度消息覆盖错误提示。
  await Promise.all(Array.from({length:catalog.parallel},worker));
  if(failure){await tell({type:'incomplete'});throw failure}
}
self.addEventListener('install',event=>event.waitUntil(install()));
async function activate(){
  // 只有新版本安装完毕且旧窗口均已关闭／主动更新时才释放过期包。
  const cache=await caches.open(coreName),sound=await caches.open(audioName);
  const keep=new Set([indexKey,...core.keys()]);
  const drop=async (where,accept)=>{
    for(const r of await where.keys())if(!accept(r.url))await where.delete(r);
  };
  await drop(cache,url=>keep.has(url));
  await drop(sound,url=>voice.has(url)||url===absolute('__vocab_complete__'));
  await self.clients.claim();
  await tell({type:'active'});
}
self.addEventListener('activate',event=>event.waitUntil(activate()));
self.addEventListener('message',event=>{
  if(event.data?.type==='version')event.source?.postMessage({type:'active',rev:catalog.rev});
  if(['preflight','apply'].includes(event.data?.type))event.waitUntil((async()=>{
    // 先确认只有当前窗口，再由游戏核对存档。应用前再次检查，避免两次消息之间打开新窗口。
    const other=(await tabs()).some(t=>t.id!==event.source?.id);
    if(other){event.source?.postMessage({type:'closeOthers'});return}
    if(event.data.type==='preflight'){event.source?.postMessage({type:'verifySave'});return}
    await self.skipWaiting();
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  const main=req.mode==='navigate'&&home(url);
  const row=main?shell:core.get(url.href);
  if(!row)return; // 语音由页面按需读取同域 Cache API，分享、下载和其他网页不由这里处理。
  event.respondWith((async()=>{
    const key=main?indexKey:url.href;
    try{return await getFile(await caches.open(coreName),key,row,false)}
    catch{
      // 缓存被系统收回后，重新联网可以直接载入最新页面。
      try{return await fetch(req)}
      catch{return new Response(main?'暂时无法启动单词疾跑，请联网重新打开一次。':'离线资源缺失',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}})}
    }
  })());
});
