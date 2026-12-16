/* Printing carousel. Artwork must match the exact app card ID and variant key. */
(() => {
  // White outside the physical card is baked into these verified CardCorpus scans.
  // The outline is fitted to the image itself, not its slot. Never infer it from
  // a card's set, rarity, or colour, and never modify the source/share image.
  const whiteCornerScans = new Set([
    // Pitch Black
    '016e207cfed39a8b539befe809a137af', '07e5ed4cdd91d0964b8631ea8a9f3078', '08e13e502b725a9a83ecbd21e8fdc5cf',
    '0999d562ab16f49f6d5989df34588ed9', '0ab2c6b2c1c685522f1694eb4bcffa57', '0c02b582a41b3b3158341132010bf275',
    '0e9067578673bd94bec2894e1c2c6538', '0fbc9355f7aec7fb966f9e3ebeb63aaa', '0fc406c2e252d83ecc265d27d898d4f8',
    '108fbbc0bf492f0a8e18ba6f71913849', '1118fdad6789812ff66fff2e734b77bf', '16b210aa4aa94a0c74713a894846eb50',
    '1bee93282921be491da0fa76ba72c1f5', '1f56d27710835a4daf8caf901d1cdddf', '23b4dee2af66c65cebd1b355f622774b',
    '23e556ae52d5bc240f9e5aa523d3eba8', '241e709fb55082f6806f1b63367e644e', '26fa7bd66d5f68238f571e7d21e843d1',
    '2b4ea0c4e63e664540d4f9d0ebd03996', '2cee531d6c981d4791dea16762bb3221', '337b8bea6159a28055705ad66f90254f',
    '35a0f2c13b07a69a780854d427e098a7', '35d695f9982432422be9335650d4247b', '37d6fe5967649abe24bf6f4289897d9e',
    '39514d7e68c8207cf66e8cff94c6be91', '39dd19858cda13f07591709d8237faa6', '3a09ce273df9ead2abae282f15956199',
    '3ba2a2461606d9f27e1fa28d1be105cf', '3c9e94a781d0e38364ea9fcddbdf5259', '3ceac9303f95c647990370411c7e7c9c',
    '3e40a0b2322ace72f7eba0edbb9b2e63', '3e58c900ebe266582ca86dadee3fc251', '3ea2780be89907943232710c2bbab3b9',
    '3ff6883d3a9fc8c768b5963039d162e0', '4129512583b3720d1c0d679befae6f8b', '44309088020d618844fbf7bff71e6a24',
    '4447d61b5f1d63c4e5c4421f27565938', '44582d757a9ec54269283bfc33437efe', '457b172fe27d36190f087516b53cc434',
    '4aa40009671d58e7ba49c5cfc6508640', '4cc5bb13ef318d933e1bd1c2b9293f9e', '522f026762154b82075be2d88549f65c',
    '53801424275f6d4ca89c5e236bf01ecd', '54e8d358ad80b8f322e2b1b49b828eb0', '55831ff108d55baa653e8fe92a99740f',
    '58cdaefec1270d1772e1503cccec2cea', '5bb77c93c581bf801d6854330b859154', '5f851757ff4d027a66a6644c21f72bd6',
    '67ddff37a3f805b2e53f2c955c28d222', '6f6d809af329ee61197c56c579ce5ec2', '6f6f72242e270e0f6d82688720b07c83',
    '70c30973166a7699600f47b9e97c5f16', '716c3788435fd66c85a33486d260ef63', '716fcf86d28a51f74657253158e9ad93',
    '72e6e41840a391acab6257fb050d21fc', '74b53d6329b90ffd723b1f6e7fa653f4', '7526ff6374883eddfdb556d8f88fcd5c',
    '75e1ecc75ec3bafb01542cda5b5c175c', '78d6b2086f343c35fbf16b80bdbf63f0', '7baf978f2653286de3ed0abb65d62887',
    '7c78a4ab0bad9339b3b5bb9f71778d12', '7d686e01e24bfb10804ba76634eedbfd', '7eff24d2dc50f8cd3d87de39d80a2111',
    '81ee86b77ecb6adfc0302348ea04f817', '84198207548d45adbc8f906c8129e1a2', '87674d9ce4be1474f86bd7026adbe246',
    '89a2475c2be8941af765df632c9fe02b', '8c2cc9afb5c11090e377c76be0060610', '8f1698e3d726a16b7b44162ebbe44ffe',
    '8f65ca82df37fd4e81164d5eff9b50b9', '91854d689ced97c9fd47e8c41746e575', '9356ce25babe80a2e460bd5409ecf3cf',
    '938443e3f5cfbe6001ce19d160ea8b0b', '9550c069298d97519b6e347061332b40', '961ab0e3773726942061685eebb1c389',
    '99280f4e1c0b18213c203748c591c97a', '997f487ccbdb7761a8470265ecd3e348', '9e03b27ee14e627874fcd10617c0403c',
    'a5a20f287827604634085c3c2348e491', 'a70f141d1643d3ef2ae2c9a636bcd3f0', 'a791e0cac7fe155f9995ff23abe63775',
    'aa69c0d197e01e6438c3cd77e8b388df', 'affe9786c2efc6d66c1ce4a4448116d2', 'b58ef7c857e62e1e8a29ce566e668aa0',
    'b6a4ec5a290ce3e8e6c744a4380261b5', 'b7bd588ccf885674dfa386980d3d2379', 'bb4d7ba143dee4a717339d82365fc3c7',
    'bbaa1781db2e1155398b0c4a4caccfcc', 'be63b820412615606617fad0bd45cd4f', 'c1a406a326fa87e243cc0e771ed900d8',
    'c36ae97a742ed888e6154abe13595f6a', 'c89bd1c24ca9dc8ffefaede019c3348c', 'cbd12a816214265d976d3ebbe3d20110',
    'cbe74185b34ae563633b48fe2861cdc1', 'd0d2c2873d493da8daf955fe493c1958', 'd17b85dc0c4cd13a2ea5e47a0346c237',
    'd434bdf69a76280cb702a10603f312a5', 'd46279f230f81ba4fcff0df5a0247f01', 'd752ab8135d5d6df2b08d4254e4d1cc7',
    'd80e793dc0b0a0ecd8058f8186f7326e', 'd904d9a9b56e7c3a240dff01aede42f6', 'da0dc07c44bcc380b63a4d945304b6a2',
    'dd9c2f0b0397295f48b3be9d3ef85227', 'dfd2e3ca9c1fef8689d18f34adcb246e', 'e043a1a2385541bc41a1ea720d900ca3',
    'e7f6e36893de6264ff2a7ee7d12b8da7', 'ebbefbd1f22c07b9b61b743f1b81fabe', 'eec82c266f5387a1657a001174a6f059',
    'f0010228ce0d6ca6d52b1f6c8d97dea9', 'f0daccbb3ab89c66889fd8406254cd80', 'f0fcfbacfceec620918076f1ba3f0909',
    'f2ce951c950ff37bcc17a42632afb10e', 'f37d9629329d4a2565a49d8758e9a8c2', 'f456dbb2a2fc6c46429d42d578d614e8',
    'f4bda1cb034ed09c72184028de6e0f42', 'f7b4850620ff36e0056cdfb53bb9f32c', 'f988abde64e62cdc9c23ac372be426af',
    'fa49800f44275b34d32892acbe83ded9', 'fb89e57d2267ce51ea08930e6d524a5b', 'fde96bf614b1f2b902330db5f43830e9',
    // Chaos Rising
    '01cd5c80f5ce2b9a074bd388321bd534', '030a3fc6f2d3ed9b557065fbb7691918', '0bace855cf40a30f15931150a25db17b',
    '0d45182d0da26f8c5028ad0f1747eb39', '0f4b31041c45dde7a75c59bf4c4de56c', '1574d65acac717fb002f070f72add92f',
    '15e47dc174278d6944df60254104b4d4', '1733d6c814a7741a50e600e71e730e2f', '18643420e3422bf1355aba88dc60d3c9',
    '18809e0e252bc2dfb644d37d0049e5ab', '1a0a07efc50fd4937bc1e5b3e3e48b24', '1c185ab2f08b7ef44c4a37904caf7702',
    '1d92e9632c8fbfb4c94635a543ed2a77', '1efd595b2ede60d0e889ac46dd8ab05c', '201b4d83e38ea6d210e76a5a9f7b674e',
    '223f1a27b3513964fc43fcda858db994', '22b94bb4d15d32c58dab17057ca4be52', '22c5e058465ed7e271f704186a5d0c77',
    '22fdd27e2c9880909b51a560a2ae0475', '236011e217585d5f7558fa30c25fea61', '2a863b9000792907b325f805e77c1e0b',
    '2b98d3d5ac8e46fb028274d0d9e8669e', '30a39ce983cd6f58c56acf1737ff6271', '344a37e0f04e24b8c2d157b20990b905',
    '34b0c2ee69c7c6c9700be4f07957d69d', '39442f78a83cda2d83c60ee9427c9b31', '39543cce02c5a76a247f6065895a3f91',
    '39c6ebed4fe294212ebf0125f83f55fd', '3aae86aeaf2f4e6f90c0350189b69247', '3b8ccb7011bb3240a042282472993bce',
    '3e1579d4d9f847ca1c88fe6254d362e7', '3ea59738c4e574689b524e10020fa3e7', '473d67356443dfce37867abd69cfe4bd',
    '47a761fb886653b7841375ac84eaf7fa', '48d65c2cc3b7fcefd32fa8888882c7d6', '4a262201dba896481fead5c80e652700',
    '50936684cee9af93acda2ab93c9eef26', '51318ceb623c07d870a217dda0effef4', '57773dde8142c6f375fb5e07141a413f',
    '5a0d844bcb497ab1bef632666cc9ef03', '5b5c4cb56d888fc3ecd733260c49af7b', '60b8512bc790380836fcc7fbea204cce',
    '61472539b1f258b04aa2e01596af33c1', '61f38960edd300eedb993b8167607b92', '62e062dadf92f5c4a128a71e64813efc',
    '648cb358e99d64f3269e23cdbdc653d0', '65a8fb309f21025c01c1e9e82f098638', '661c2890233003c6584880ca90ffb60a',
    '6b336f1e0bb379c45e3281683927bfbe', '6cc556a91c0a1137ed6cfdf2803a4a01', '6dac882890208ed08d4a82269420a8d3',
    '718e850b57e13d62c2760c70db15583d', '753207aed5a766fe8346b6679583eea3', '754a3ce797579470c0f827f48bb5be23',
    '75dc7776a481c04523a34c81dd664a39', '76da67d131b5e99e7010358fa0e49b53', '7884f99bcec934ef6b31d7647593f2b5',
    '79e38d5751a94b347cdcfd95b1ae418c', '7b1cd3e65dab708bb63f5e019fc82521', '7d03a25d81a9889863257e22b452356d',
    '7db7cd6178cd941fad15c1faedd4ac31', '7dff378ee2b2254a912204ffa94732be', '7fc2fb9e6745cb5389c20d9db2188ac6',
    '808b502f06f1f7d0bb22d27f4322fc3d', '85392dd1653b9d98de5781c2178f35d4', '8542975bfa7728dc69024ad3c951e0c5',
    '8547457f84b914efe8b2fa403bc4cf40', '8a776e7ee815e1bef6f19630f83f10f5', '8de71f265c3c991cfdeca3751f3658b5',
    '8ee3dd860985a06b4475ee562df5b8df', '8f2aa0394ed51c66977e7ea8606cb0be', '8fc2c0a586ada9913e4cf37d12203a22',
    '9ad32d50d09ccdd1a8b679d8d46b8ed1', '9b54035f3f17d54ed2144c9b430dd895', '9de3926e8158fd4a8bc47bdde3fe627b',
    'a3f82f0a27e6a4dcfdf6d918c1f663f3', 'a6c09a4093d8405c5aa8ee58d37714b9', 'a7cc0cc40c36d0c189936dd55e6c4d36',
    'a8b176c8588af298c455017020950599', 'aa06a26078cd8f59b9910350f1cc9659', 'aa6c660bd86439899111e7d2c147d427',
    'ac675b8b6758f162d36f2a48db8e1505', 'acf20a99cb482099f02654db967a7b51', 'aff9e059aa2e5f498931a3d29716c965',
    'b0cb2cb38afbdf299d4c8b4c8b032970', 'b532facd0530400177c3466cd00637e0', 'b7a030cb17f2e0473c7e02177546b7d1',
    'b9a5fbe884331dc554cce7c63c5bcf3a', 'bddcc985948801966212aeffec138d26', 'c03b371dccbe665fa3c5d65d13c023b7',
    'c52b9dee719778c68801de6016f80732', 'c712ecce9654cb7d585e43e33fb1d010', 'c7ca37f95e8aa966e9dae4d45a505a6b',
    'c80349d84f66cbdf3433e3da04489e00', 'ca945773470aa37a544af17b8da7d447', 'cec56f0a292d5435f4c6b857d1886b11',
    'cf57a3f7536581dad3e471cd252a977d', 'd16cc64d3505db3f0e659f5b4d7e4474', 'd2eb9517a9b8093b1a3855f2a2026dfa',
    'd6324a0c5f66a71dcda63dfc019cb917', 'd67d32f496f1435a4e78b0b4fbfa79eb', 'd6beb5e4dcf5190c6af32daa9c208a1b',
    'da81c3c048b68f02f50a4338a4be942b', 'dce733e0bea0afb4fa8c75965dd4eb82', 'e2426d8c0cee45dd9b4ffdd816cd2ae0',
    'e2c72ab9fb450e5f65bb8138a84d8123', 'e4342b9f5c9bdbef958aeb8da242996f', 'e6b480b9e0c27b7fa98d02da41d5f3a7',
    'e8a512d2a53f3a7bff74c5f7fd5ed193', 'e94069df8c4a6b8821b3daee2d21ae3b', 'ea9748ce0422280e5e1e8c6f3d7364f5',
    'ed2e98c8775cb6616cb0fdd2d9dc23d9', 'ed32f5aafac1954424c7f84b2423558a', 'ede3d1b231433202ca8193c1b771d359',
    'f0e78118f7a685489f0f670d18b22006', 'f119cd818e0a6190c2bc1b919b94c7e0', 'f2c413fe39c3329fd8655da2e3fb9ae2',
    'f448a3fd947cb99dd5af4c631818d50f', 'f5ba3c116bd7d15b4a735df3f1fda57f', 'fab2c1cbbf1a0388bf515abe6191e916',
    'ff8e1137e4df4516e56283893293a796',
    // Perfect Order
    '0047330c97dc565aeee41a9bd2bb47a1', '00e48401f4087b649701765d4d0d9d20', '01bcf60666186ceb7270d2d6c6d59d6f',
    '04256f94d27e3347080018eeeae93ca5', '08d4855879dfad53137e7e70bbe076f8', '0b5ecc6ccb938d23e3639e15d4f7bdac',
    '0cdca1e2f64fd40763e3f2f0ca3b2e9f', '0e5fdcff7e3013eb0c90e9e6542329f2', '11a1fc36e42f284d7c0cbc099ef81598',
    '18889137b450e25a05e743575604b300', '1d64f72547c006429d69d462ff21cc10', '206ceab1bca61a743b6935e6fb68a2e2',
    '21ad18acdebca41cf9d3dbad74eee311', '227c18b9cb2a1ee1952ff1e298544d24', '2434e3f4122d890ab00ee78b998d0323',
    '2463e735a107e6e685f6d82dd78b1deb', '28c0bcfc1ab11c8a443b17ad3f9a0988', '29efdf685abc594b4a9c8efa8817b7ca',
    '2cddd7b160c678a0fa7ca309a8c55b37', '2f477d46a36c3a0382d694d0a8bf9350', '312bfd897b60bf8a7d505930c8978f01',
    '34227b41c97eb7c3a67abc9122c1904b', '3450e887b56af44f96a3a77921298351', '3451878014c7bfa379bf7a4ce95685f9',
    '39b21a4b2f764e40e0a22fa31894752d', '3b5df4f3c0c1c4add3c282e2b4d982ff', '4256eb277f099f09fcd3bc45fdfa3da5',
    '43f0372adf23609b4959cd2f29c0a042', '45c3a5fe5734c9afc35b88e1caa20c8b', '48cf26a94f3a6f7ee11a9abbc6d88f04',
    '4df5d834fec89fedc54e89c0c2897a2e', '4ecfd322a74ad70dfb493559007dd239', '522b6388e543d0506fde301cdb990dca',
    '5335cde1bc3e30429075e4abd0186a7c', '5391f75b1eaf41af62f0e9035af751e4', '53fedde4ec74e68c761964e74238268b',
    '5519e8fadb5fd484498a7cdf5a2778c8', '5599c2d9c57a8e5020956090e9beee0a', '55d010ba37a5a717dbde53aa61a1a971',
    '56a7e25b7bc4bddd43ebb88106193750', '576a607b5a8e1ae00ed50b98b5b07ca4', '59b8970bfb352af59fa2d7636bb3504d',
    '5ec442d18894aadd1e423d353e418604', '5f40195050408434fdcc2f0aaabebc2d', '601899eeccfe532457a3d48a7809e546',
    '601d4dc6f149b7033c9f3addd5727729', '62af0d8240e557dff776bf9c7c0a7f7e', '65f588e119d6a1705d2a591f569f9e1b',
    '65fe7621de1dac918988319e26591bde', '6a7ce5fc5b08e21085474b60a25b4de1', '6ab815fae93243d9f62598001b2aefb5',
    '6b3ad71169970a86b7a88db30fa7c67c', '6b75a94618f562ab19a6eb307e966e96', '6ccb453ab328d6597a063b24cd2ef348',
    '6d31a7e0d801dd28f9b69425806fffd7', '6d46045a3969a2599e8c96c3aa6c0940', '6d56d63c2778bddaca3f5812174c76b4',
    '6ffda7a1a3cb6cb404a25a7ace4646c1', '71a9188799e61d6c3baedf2f72dc7634', '7224ac8619e9534c7c89bdebb5b905fc',
    '77dc2043a8a475df17861eec451c9367', '781ed66e0f963e0f7e031c71af32f16f', '810d95c29c03586885f1b05444b26426',
    '82ee1baa04380441f924461fca8ab84f', '84d4a743956cf3e13fc4fd8852a6bf2d', '858ee0f4ea40dd119632be4af370a4de',
    '86344728bfc4a7b76774150fad0de34b', '8656e14153bc00decc584ba1800144ca', '8920adda61ecb0180f2de8a2cf543dc5',
    '89f6e91cb72f9f1098113df45cab598f', '8ab3628ff05423505226ebf9006d332e', '8d0a4fafc7f716a9c70c6775043cf102',
    '8d8d0b42f6d16cfc90396b3c3870e862', '8de5cbbc3e944f0761a93be7966906eb', '8ef3f609783968b071caacbc3aebcdd3',
    '8f66d5b6e61a8161dad49210715351bf', '90dfec0720fe80c24b60a7a0a74caaa8', '992ee0b8307d2d6c4249b83f9d8195a7',
    '9a10e0933e31efe8fd58b9b83d5c1aca', 'a1020c4cc23b2a568ebd4860f49fb609', 'a1182f7f7b5f3c5bcc238d3b0ebd9b84',
    'a22990e2d31c4445e23a0e4f07b1bbab', 'a8cf5d16e33b524979804f71fa1a17f7', 'ac731a2d7ad84631870e8ef0c3aa471a',
    'b20757f617135448fa0698194f8c26f3', 'b233af1d817c526329cb2a9d3b4c8865', 'b356ac8800b66a893dea071d156824f1',
    'b6c40a69e6f82c6590a76e3a02733968', 'b7883980588eec4e052eeb08526091de', 'b9da601785b101c9c109cd3611f09d8f',
    'c19801e7f6949530194e68e4cfaba21a', 'c237e1182daadb0a4d6c5412fa8dc71b', 'c2dfa537f39784bb046bbf4561a024f5',
    'c4372dbb9e23aa2ab7a58bd24e424384', 'c4539c645c858329ccb606533ed4e2be', 'c73f8c1a0fb178159134b3e110ff43e2',
    'c74f839cdaef8ef76eecea21eab518d6', 'c7f9932ed046986be0db44e00b011000', 'cf09f39a6e8e0b703a1102e0caa345e0',
    'd17bc85698cbafba7792fc2ddc6f69c4', 'd219e28289c64a4c64bc9f90beda42c2', 'd311d794aaebe8a523403c74c057767d',
    'd367b9d0eebcc173bf130f46683ed1f2', 'd55bc07d49117d859d2fdf78b9a9db13', 'd5bfc39ae2ea3d614dac962bd5d8d927',
    'd8df1b69d1e4d46b8520d621391fa846', 'd997b04f8ec2ec49465afd076153afe9', 'd9de4f31c71e64079c58b91129b4a2e8',
    'dac055019d54bc894af2274830174063', 'daf38da2e7e26ec84c948ab66bee5572', 'e1a8764f184b157459929e1015582130',
    'e2033b06ae3e6a781897d628cb0a6fd4', 'e289d48733cfde57315fbee07695089e', 'e4250aacb147fc9fc4c9d3a486a7f146',
    'e53c45f6818f45634e428c2552714ee8', 'e62f84b9f94a36423614ffe9e842ea05', 'e662520acf47e51584f550745c0cec2f',
    'e93c1421b383afdf2ce261f763bb70b2', 'e9adff5dee85080882abbf82c6f62958', 'ecf923d20074d601f240e0bc3a234ab3',
    'f21d1c3eac95a824d1bf914b189394af', 'f42f9e6ef9386939d0d2b7dc94a1b429', 'f5e6be9c13f58b918b8f8e0f85203618',
    'f807e80b6af233a8b322e65924623f7b', 'fd6caac673aa536ba86f2772dc462055',
  ]);
  const faceSelector = '.tcg-set-card-image-wrap > img, .tcg-zoom-img, #zoomCardMagnifierImage, .zoom-shared-card-sprite';
  function applyScanOutline(image) {
    const src = image.currentSrc || image.src;
    const match = /^https:\/\/img\.cardcorpus\.com\/s1\/(?:240|480|960)\/([a-f0-9]{32})\.avif(?:[?#].*)?$/.exec(src);
    const {naturalWidth: width, naturalHeight: height} = image;
    if (!match || !whiteCornerScans.has(match[1]) || !width || height / width < 1.38 || height / width > 1.42) {
      image.style.removeProperty('--tcg-scan-outline');
      return;
    }
    // A 21 px radius on the measured 480 px master follows the white cutout.
    const radius = width * 21/480;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" rx="${radius}" fill="white"/></svg>`;
    image.style.setProperty('--tcg-scan-outline', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
  }
  // Capture native load events without interfering with lazy loading or CORS.
  document.addEventListener('load', event => {
    if (event.target instanceof HTMLImageElement && event.target.matches(faceSelector)) applyScanOutline(event.target);
  }, true);
  const view = document.getElementById('zoomViewArea');
  const modal = document.getElementById('tcgZoomModal');
  let ctx, selected = 0, panel, artworkNote, paintedKey = 'standard', gesture, epoch = 0;
  // Exact Sword & Shield promo display review. Preserve existing stamp keys:
  // the displayed finish name does not define ownership or the marketplace bucket.
  const swshPromoRules = {
    SWSH010:['Gossifleur','sequin'], SWSH011:['Wooloo','sequin'],
    SWSH012:['Morpeko','sequin'], SWSH013:['Galarian Ponyta','ponyta'],
    SWSH028:['Duraludon','duraludon'], SWSH029:['Rayquaza','rayquaza'], SWSH039:['Pikachu','pikachu'],
    SWSH040:['Hatenna','sequin'], SWSH111:['Galarian Rapidash V','prize'],
    SWSH129:['Umbreon','umbreon'], SWSH149:['Flareon V','prize'],
    SWSH150:['Vaporeon V','prize'], SWSH151:['Jolteon V','prize'],
    SWSH152:["Professor's Research",'juniper'], SWSH178:["Professor's Research",'willow'],
    SWSH167:['Professor Burnet','burnet'],
    SWSH195:['Leafeon VSTAR','prize'], SWSH197:['Glaceon VSTAR','prize'],
    SWSH220:['Rowlet','sheen'], SWSH221:['Cyndaquil','sheen'], SWSH222:['Oshawott','sheen']
  };
  const swshPromoRule = card => {
    const id = String(card?._tcgDexDetailId || card?.id || '').toUpperCase();
    const m = /^SWSHP-(SWSH[0-9]{3})$/.exec(id);
    const n = String(card?.number || card?.localId || '').split('/')[0].toUpperCase();
    const rule = m && m[1] === n ? swshPromoRules[n] : null;
    return rule?.[0] === String(card?.name || '').replaceAll('’', "'") ? rule[1] : null;
  };
  const promoPrint = (type,foil='') => normaliseNamedPrinting({type,foil});
  const promoStamp = token => normaliseNamedPrinting({type:'holo',stamp:[token]});
  const smReview = card => {
    const id=String(card?._tcgDexDetailId || card?.id || '').toLowerCase();
    const number=String(card?.number || card?.localId || '').split('/')[0].toUpperCase();
    return id==='smp-sm04' && number==='SM04' && card?.name==='Pikachu' ? 'launch-pikachu' :
      id==='smp-sm51' && number==='SM51' && card?.name==='Alolan Meowth' ? 'alolan-meowth' : null;
  };
  const arceusShiny = card => {
    const number=String(card?.number || card?.localId || '').split('/')[0].toUpperCase();
    const name={SH10:'Bagon',SH11:'Ponyta',SH12:'Shinx'}[number];
    const id=String(card?._tcgDexDetailId || card?.id || '').toLowerCase();
    return !!name && card.name===name && id==='pl4-'+number.toLowerCase();
  };
  const isWotcNyPromo = card => {
    const id=String(card?._tcgDexDetailId || card?.id || '').toLowerCase();
    const n=String(card?.number || card?.localId || '').split('/')[0];
    return n==='51' && id==='basep-51' && card.name==='Rapidash' ||
      n==='52' && id==='basep-52' && /^ho-oh$/i.test(card.name);
  };
  const reviewNamedVariants = getNamedCardVariantDefinitions;
  getNamedCardVariantDefinitions = function(card) {
    if (isWotcNyPromo(card)) {
      const stamp=normaliseNamedPrinting({type:'normal',stamp:['pokemon-center-ny']});
      return [{key:'standard',label:'Standard',printing:promoPrint('normal')},
        {key:namedVariantKey(stamp),label:'Stamp (Pokémon Center NY)',printing:stamp}];
    }
    if (arceusShiny(card)) return [{key:'standard',label:'Shiny Reverse Holo',
      printing:promoPrint('reverse'),requiresExactBaseQuote:true}];
    const rule = swshPromoRule(card);
    const sm = smReview(card);
    if (rule === 'umbreon' || sm === 'alolan-meowth')
      return [{key:'standard',label:'Cosmos Holo',printing:promoPrint('holo','cosmos')}];
    if (sm === 'launch-pikachu') {
      const sequin=promoPrint('holo','sequin');
      return [{key:'standard',label:'Non Holo',printing:promoPrint('normal'),requiresExactBaseQuote:true},
        {key:namedVariantKey(sequin),label:'Sequin Holo',printing:sequin}];
    }
    if (rule === 'duraludon') {
      // One collector-facing EB Games row with the verified Canadian scan.
      const gameStop = promoStamp('gamestop');
      const ebGames = promoStamp('eb-games');
      return [{key:'standard',label:'Cosmos Holo',printing:promoPrint('holo','cosmos')},
        {key:namedVariantKey(ebGames),label:'Stamp (EB Games)',printing:ebGames},
        {key:namedVariantKey(gameStop),label:'Stamp (GameStop)',printing:gameStop}];
    }
    if (rule === 'rayquaza') {
      const cosmos = promoPrint('holo','cosmos'), pixel = promoPrint('holo','pixel-cosmos');
      return [{key:'standard',label:'Cosmos Holo (Rebel Clash Blister)',printing:cosmos,requiresExactBaseQuote:true},
        {key:namedVariantKey(pixel),label:'Pixel Cosmos Holo (Sea & Sky)',printing:pixel}];
    }
    if (rule === 'ponyta') {
      const sequin=promoPrint('holo','sequin');
      return [{key:'standard',label:'Cosmos Holo',printing:promoPrint('holo','cosmos'),requiresExactBaseQuote:true},
        {key:namedVariantKey(sequin),label:'Sequin Holo (General Mills)',printing:sequin}];
    }
    if (rule === 'burnet') {
      const anniversary = normaliseNamedPrinting({type:'normal',stamp:['25th-celebration']});
      const professor = normaliseNamedPrinting({type:'reverse',stamp:['professor-program']});
      return [{key:'standard',label:'Non Holo',printing:promoPrint('normal')},
        {key:namedVariantKey(anniversary),label:'Non Holo (25th Anniversary Stamp)',printing:anniversary},
        {key:namedVariantKey(professor),label:'Reverse Holo (Professor Program Stamp)',printing:professor}];
    }
    if (rule === 'juniper') return [{key:'standard',label:'Holo',printing:promoPrint('holo'),requiresExactBaseQuote:true}];
    if (rule === 'willow') {
      const deck = promoPrint('holo');
      return [{key:'standard',label:'Non Holo (Pokémon GO Code)',printing:promoPrint('normal'),requiresExactBaseQuote:true},
        {key:namedVariantKey(deck),label:'Vertical Line Holo (Battle Deck)',printing:deck}];
    }
    const rows = reviewNamedVariants(card);
    if (!rule) return rows;
    return rows.map(row => {
      const p = row.printing || decodeNamedVariantKey(row.key);
      const hasStamp = stamp => p?.stamp?.includes(stamp);
      let label = row.label;
      if (rule === 'pikachu' && hasStamp('25th-celebration')) label='Sequin Holo (25th Anniversary Stamp)';
      if (rule === 'prize' && hasStamp('player-rewards-program')) label='Holo (Play! Pokémon Stamp)';
      if (rule === 'sequin' && row.key !== 'standard' && p?.type === 'holo' && !p.stamp.length && (!p.foil || p.foil==='sequin')) label='Sequin Holo (General Mills)';
      if (rule === 'sheen' && row.key === 'standard') label='Sheen Holo';
      return label === row.label ? row : {...row,label};
    });
  };
  const front = () => document.getElementById('tcgZoomImg');
  // Fold any tick from the briefly separate Australian row into the one
  // EB Games option, using the app's existing collection migration path.
  const migratePromoVariantKeys = migrateNamedSetCardVariants;
  migrateNamedSetCardVariants = function(card) {
    let changed = false;
    if (arceusShiny(card)) {
      const base=getSetCardVariantKey(card,'standard');
      if (base) {
        for (const k of ['holo','reverseHolo',namedVariantKey(promoPrint('reverse')),namedVariantKey(promoPrint('holo'))]) {
          const old=getSetCardVariantKey(card,k);
          if (old && memSetCardVariants.delete(old)) changed=true;
        }
        if (changed) {
          memSetCardVariants.add(base);
          invalidateSetVariantOwnershipIndex();
        }
      }
    }
    if (swshPromoRule(card) === 'ponyta') {
      // The old blue Cosmos row and the displayed default Cosmos artwork
      // are the same physical version. Do not turn either tick into a cereal copy.
      const alias=getSetCardVariantKey(card,namedVariantKey(promoPrint('holo','cosmos')));
      const base=getSetCardVariantKey(card,'standard');
      if (alias && base && memSetCardVariants.delete(alias)) {
        memSetCardVariants.add(base);
        invalidateSetVariantOwnershipIndex();
        changed=true;
      }
    }
    if (swshPromoRule(card) === 'burnet') {
      // This is the same physical Professor Program copy, previously keyed as nonfoil.
      const stamp=['professor-program'];
      const saved = type => getSetCardVariantKey(card,namedVariantKey(normaliseNamedPrinting({type,stamp})));
      const old = saved('normal'), corrected = saved('reverse');
      if (old && corrected && memSetCardVariants.delete(old)) {
        memSetCardVariants.add(corrected);
        invalidateSetVariantOwnershipIndex();
        changed=true;
      }
    }
    if (swshPromoRule(card) === 'duraludon') {
      const retired = getSetCardVariantKey(card,namedVariantKey(promoStamp('eb-games-australia')));
      const current = getSetCardVariantKey(card,namedVariantKey(promoStamp('eb-games')));
      if (retired && current && memSetCardVariants.delete(retired)) {
        memSetCardVariants.add(current);
        invalidateSetVariantOwnershipIndex();
        changed = true;
      }
    }
    if (smReview(card)==='launch-pikachu') {
      const standard=getSetCardVariantKey(card,'standard');
      const launch=getSetCardVariantKey(card,namedVariantKey(promoPrint('normal')));
      const prefix=standard?.split('__').slice(0,-1).join('__');
      const marker=prefix && 'migrated_sm04_prints:'+prefix;
      if (standard && launch && marker && !memSetCardVariants.has(marker)) {
        // An old green tick meant an undocumented Holo, not the launch copy.
        if (memSetCardVariants.delete(standard)) memSetCardVariants.add('archived_sm04_generic_holo:'+prefix);
        if (memSetCardVariants.delete(launch)) memSetCardVariants.add(standard);
        memSetCardVariants.add(marker);
        invalidateSetVariantOwnershipIndex();
        changed=true;
      }
    }
    return migratePromoVariantKeys(card) || changed;
  };
  const availablePromoVariants = getAvailableSetCardVariants;
  getAvailableSetCardVariants = function(card) {
    // Do not let imported/previously saved unsupported options reappear.
    const sm=smReview(card);
    if (arceusShiny(card) || isWotcNyPromo(card) || ['umbreon','burnet','ponyta'].includes(swshPromoRule(card)) || sm) return getNamedCardVariantDefinitions(card);
    const rows = availablePromoVariants(card);
    if (swshPromoRule(card) !== 'duraludon') return rows;
    const retired = namedVariantKey(promoStamp('eb-games-australia'));
    return rows.filter(row => row.key !== retired);
  };

  // All card-preview rows reserve the first line for the variant name.
  // Put the price (or N/A) and its source together on the second line.
  const baseVariantLabelMarkup = getSetVariantLabelMarkup;
  getSetVariantLabelMarkup = function(label,price='',zoom=false) {
    if (!zoom || !price) return baseVariantLabelMarkup(label,price,zoom);
    const safe=escapeSetVariantHtml(label);
    const amount=price.replace('margin-left:.4em;','');
    return '<span class="tcg-variant-label-line">'+safe+'</span><span class="tcg-variant-price-line" style="display:block;line-height:1.1">'+amount+'</span>';
  };

  async function fetchJson(url) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(),6500);
    try {
      const response = await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
      if (!response.ok) throw Error('Artwork catalogue unavailable');
      return await response.json();
    } finally { clearTimeout(timeout); }
  }
  let setMapRequest;
  let setMapRetryAfter = 0;
  const cardCorpus = window.cardCorpusArtwork;
  const resolveCorpusFront = cardCorpus?.createResolver({
    loadMap: () => {
      if (Date.now() < setMapRetryAfter) return Promise.resolve(null);
      if (!setMapRequest) {
        setMapRequest = fetchJson(new URL('assets/variant-artwork/cardcorpus-sets.json?v=2',document.baseURI))
          .then(data => { if (data?.version !== 1 || !data.sets) throw Error('Unsupported artwork catalogue'); return data; })
          .catch(() => { setMapRequest = null; setMapRetryAfter = Date.now()+30000; return null; });
      }
      return setMapRequest;
    },
    fetchSet: fetchJson,
    displayName: card => getCardDisplayTitle(card)
  });
  const resolveCorpus = resolveCorpusFront && ((card, printing, isDefault, siblings) =>
    resolveCorpusFront(cardCorpus.deltaReignArtworkIdentity(card,getVerifiedDeltaReignVariantNumber),printing,isDefault,siblings));
  let assetsRequest;
  let assetsRetryAfter = 0;
  function artworkManifest() {
    if (assetsRequest) return assetsRequest;
    if (Date.now() < assetsRetryAfter) return Promise.resolve({});
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    assetsRequest = fetch(new URL('assets/variant-artwork/manifest.json?v=33', document.baseURI), {
      signal:controller.signal, credentials:'same-origin'
    }).then(response => {
      if (!response.ok) throw new Error('Artwork index unavailable');
      return response.json();
    }).then(data => data?.version === 1 ? (data.byVariant || {}) : {}).catch(() => {
      assetsRetryAfter = Date.now() + 30000;
      assetsRequest = null;
      return {};
    }).finally(() => clearTimeout(timer));
    return assetsRequest;
  }
  function approvedImageUrl(value) {
    // The Secret Wonders #43 candidate does not visibly establish Reverse foil.
    // Reject that exact scan even when it comes from the live CardCorpus fallback.
    if (typeof value === 'string' && value.endsWith('/d85e8a5d9648fc5ab97ec4ec9f058183.avif')) return '';
    // Verified CardCorpus fronts use the provider's documented CDN.
    if (typeof value === 'string' && /^https:\/\/img\.cardcorpus\.com\/s1\/(?:240|480|960)\/[a-f0-9]{32}\.avif$/.test(value)) return value;
    // Only visually verified catalogue fronts for exact promo printings.
    if (typeof value === 'string' &&
        /^https:\/\/tcgplayer-cdn\.tcgplayer\.com\/product\/(?:174489|232764|232767|475984|475992|476009|476015|489300|489306|278705|246275|268709|168212|168213|168246|168247|219066|219067|219106|219107|140165|161463|161464|161465|161466|190940|188320|188321|188322)_in_1000x1000\.jpg$/.test(value)) return value;
    // Exact English Canadian maple-leaf stamp, visually verified.
    if (value === 'https://heycoolbinder.com/api/thumbnail/var%3A40674?v=1791644608&w=720') return value;
    // Verified official Game On! and established Ace Trainer MEP 120 fronts.
    if (value === 'https://asia.pokemon-card.com/sg/wp-content/uploads/sites/6/2026/08/eng_news_card_120mp.png' ||
        value === 'https://www.serebii.net/card/megapromos/120.jpg') return value;
    // Other catalogue scans must be verified, locally published card fronts.
    if (typeof value !== 'string' || !/^(?:images\/|assets\/variant-artwork\/scans\/)[a-z\d][a-z\d/_ -]*\.(?:avif|webp|png|jpe?g)$/i.test(value)) return '';
    return new URL(value, document.baseURI).href;
  }
  // The old render scans omit the numbered circles. Use the exact default
  // non-Holo copy in Sets/Dex thumbnails as well as the enlarged viewer.
  if (typeof SM_PROMO_FRONT_BY_NUMBER !== 'undefined') {
    for (const [number,id] of [['SM127',168212],['SM128',168246]]) {
      const entry = SM_PROMO_FRONT_BY_NUMBER.get(number);
      const url = approvedImageUrl('https://tcgplayer-cdn.tcgplayer.com/product/'+id+'_in_1000x1000.jpg');
      if (entry && url) SM_PROMO_FRONT_BY_NUMBER.set(number,{...entry,front:url});
    }
  }
  // Every carousel slot has its own default front; alternate swipes never modify it.
  // A promoted/demoted slot keeps this layer, so horizontal navigation cannot flash a stamped scan.
  const defaults = new WeakMap();
  function defaultImageFor(baseImg) {
    return defaults.get(baseImg?.closest('.tcg-carousel-card'))?.image || null;
  }
  const defaultSourceFor = baseImg => defaultImageFor(baseImg)?.src || '';
  function refreshDisplayedDefault(slot,card,image) {
    if (Number(slot.dataset.offset) !== 0 || modal.style.display !== 'flex' ||
        slot.classList.contains('variant-artwork-alternate')) return;
    const magnifier = document.getElementById('zoomCardMagnifier');
    const enlarged = document.getElementById('zoomCardMagnifierImage');
    if (image && enlarged && magnifier?.hidden === false) {
      enlarged.src = image.src;
      enlarged.alt = image.alt;
    }
    prepareZoomCardShare(card,image?.src || '');
  }
  function fitReviewedDefaultFace(image, reviewKey) {
    // The Rebel Clash Rayquaza scan includes the black scan bed outside
    // the yellow card. Fit only its measured face, on every carousel slot.
    // Leave the source and the shared attachment unchanged.
    if (reviewKey !== 'swshp-swsh029:standard' ||
        image.src !== 'https://img.cardcorpus.com/s1/480/8f06de0ca5ec3419ac413117b40e30a6.avif' ||
        image.naturalWidth !== 480 || image.naturalHeight !== 664) return;
    const [left, top, width, height] = [20, 22, 440, 617];
    image.style.objectFit = 'fill';
    image.style.transformOrigin = `${100 * left / (image.naturalWidth - width)}% ${100 * top / (image.naturalHeight - height)}%`;
    image.style.transform = `scale(${image.naturalWidth / width}, ${image.naturalHeight / height})`;
  }
  function syncDefault(slot,card) {
    const previous = defaults.get(slot);
    const options = card?.id ? getNamedCardVariantDefinitions(card) : [];
    const option = options.find(o=>o.primary) || options.find(o=>o.key === 'standard') || options[0];
    const printing = cardCorpus?.uiPrinting(card,option,decodeNamedVariantKey);
    const nativeExact = !!card && (getFossilEditionPair(card) || getVerifiedVintageUnlimitedScan(card));
    const key = printing && !nativeExact && card?.id ? JSON.stringify([
      card.id,card.name,card.number ?? card.localId,card.originalSetId || card.setId || card.set?.id,card.language,printing
    ]) : '';
    if (key && previous?.key === key && (previous.image || previous.pending || previous.retryAfter > Date.now())) return;
    previous?.cancel?.();
    clearTimeout(previous?.placeholderTimer);
    previous?.layer?.remove();
    defaults.delete(slot);
    slot.classList.remove('variant-default-pending','variant-default-ready');
    if (!key || !resolveCorpus) return;
    const entry = {key,pending:true,image:null,layer:null,retryAfter:0,cancel:null};
    defaults.set(slot,entry);
    slot.classList.add('variant-default-pending');
    const current = () => defaults.get(slot) === entry && slot.isConnected;
    entry.placeholderTimer = setTimeout(() => {
      if (current()) slot.classList.remove('variant-default-pending');
    },2300);
    const finish = (image) => {
      if (!current()) return;
      clearTimeout(entry.placeholderTimer);
      entry.pending = false;
      entry.retryAfter = Date.now()+30000;
      slot.classList.remove('variant-default-pending');
      if (!image) return;
      const layer = document.createElement('div');
      layer.className = 'variant-artwork-layer variant-default-layer';
      fitReviewedDefaultFace(image, reviewedDefault);
      applyScanOutline(image);
      layer.append(image);
      slot.append(layer);
      entry.layer = layer;
      entry.image = image;
      slot.classList.add('variant-default-ready');
      refreshDisplayedDefault(slot,card,image);
    };
    // Reviewed default fronts prevent a generic provider image from
    // showing the logo of a different printing, including on adjacent cards.
    const reviewedDefault=String(card.id).toLowerCase()+':standard';
    const mayHaveReviewedDefault=/^(?:smp-sm(?:04|127|128|170|190|198|199|200)|mep-(?:093|120)|basep-[2-5]|ex13-111|swshp-swsh(?:013|029|152|167|178)):standard$/.test(reviewedDefault);
    const scanRequest=mayHaveReviewedDefault ? artworkManifest().then(manifest=>
      approvedImageUrl(manifest[reviewedDefault]?.image) ? manifest[reviewedDefault]
      : resolveCorpus(card,printing,true)) : resolveCorpus(card,printing,true);
    scanRequest.then(scan => {
      if (!current()) return;
      const url = approvedImageUrl(scan?.image);
      if (!url) { finish(null); return; }
      const image = new Image();
      image.alt = card.name;
      image.decoding = 'async';
      image.referrerPolicy = 'no-referrer';
      const settle = (success) => {
        entry.cancel();
        finish(success && image.naturalWidth >= 10 && image.naturalHeight >= 10 ? image : null);
      };
      const timeout = setTimeout(()=>settle(false),6500);
      entry.cancel = () => { clearTimeout(timeout); image.onload = image.onerror = null; entry.cancel = null; };
      image.onload = () => settle(true);
      image.onerror = () => settle(false);
      image.src = url;
    },()=>finish(null));
  }
  const clear = () => {
    ++epoch;
    panel?.parentElement?.classList.remove('variant-artwork-eligible', 'variant-artwork-alternate');
    panel?.remove(); panel = null;
    if (artworkNote) artworkNote.textContent = '';
    ctx = null; gesture = null; selected = 0; paintedKey = 'standard';
  };
  function paint(force = false) {
    if (!ctx || !panel) return;
    const {key,label} = ctx.options[selected];
    const rows = ctx.container.querySelectorAll('[data-printing-key]');
    rows.forEach(row => {
      const active = row.dataset.printingKey === key;
      row.classList.toggle('variant-artwork-current', active);
      row.querySelector('[data-artwork-preview]')?.setAttribute('aria-current', active ? 'true' : 'false');
    });
    const rendered = panel.dataset.printing === key;
    if (rendered && !force) return;
    panel.dataset.printing = key;
    const token = ++epoch;
    const status = panel.querySelector('.variant-artwork-label');
    const plot = panel.querySelector('.variant-artwork-content');
    status.textContent = `${label} · ${selected + 1}/${ctx.options.length}`;
    if (artworkNote) artworkNote.textContent = '';
    const card = ctx.card;
    const option = ctx.options[selected];
    if (key === ctx.defaultKey) {
      plot.replaceChildren();
      paintedKey = key;
      panel.parentElement.classList.remove('variant-artwork-alternate');
      prepareZoomCardShare(card,defaultSourceFor(front()));
      return;
    }
    if (key === paintedKey) {
      prepareZoomCardShare(card,plot.querySelector('img')?.src);
      return;
    }
    // A still-visible image belongs to the previous selection until decode succeeds.
    resetZoomShare();
    updateZoomShareButton();
    // Keep the last genuine art of this card until the new scan decodes.
    const reviewedW = typeof getReviewedWStampPromo === 'function' && getReviewedWStampPromo(card);
    const jungle = typeof getReviewedJungleArtworkVariant === 'function' && getReviewedJungleArtworkVariant(card);
    const lookupId = reviewedW && key === namedVariantKey(wStampPrinting()) ? reviewedW[0]+'-'+reviewedW[2] :
      jungle && key === namedVariantKey(jungle.printing) ? jungle.id : card.id;
    const lookupKey = String(lookupId).toLowerCase() + ':' + key;
    const jungleEdition = typeof getReviewedJungleEditionPair === 'function' && getReviewedJungleEditionPair(card);
    const p = option.printing || decodeNamedVariantKey(key);
    const jungleScan = jungleEdition && p?.type === 'normal' && p.stamp?.join() === '1st-edition' &&
      !p.foil && !p.subtype && p.size === 'standard'
      ? {image:fossilEditionArtworkUrl(jungleEdition[2],480),
        reference:'https://pennysleeve.app/sets/english/jungle/'+jungleEdition[0]+'?copy=first-edition-non-holo'}
      : null;
    const reviewedZapdos = typeof isReviewedFossilZapdos === 'function' && isReviewedFossilZapdos(card) &&
      (!card.language || /^en(?:glish|[-_]|$)/i.test(card.language));
    const zapdosScan = reviewedZapdos && p?.type === 'holo' && p.foil === 'cosmos' &&
      p.subtype === 'tempest-gift-box' && p.size === 'standard' && !p.stamp?.length
      ? 'ec4444e82aa75e83a21ae8b7192a2692' : '';
    const fossilScan = zapdosScan ? {image:fossilEditionArtworkUrl(zapdosScan,480)} :
      jungleScan || getFossilFirstEditionScan(card,option);
    const printing = cardCorpus?.uiPrinting(card,option,decodeNamedVariantKey);
    const unavailable = () => {
      if (token !== epoch) return;
      plot.replaceChildren();
      paintedKey = ctx.defaultKey;
      panel.parentElement.classList.remove('variant-artwork-alternate');
      if (artworkNote) artworkNote.textContent = 'Version artwork not available';
    };
    const showEntry = entry => {
      if (token !== epoch) return;
      const imageUrl = approvedImageUrl(entry?.image);
      if (!imageUrl) { unavailable(); return; }
      loadArtwork(imageUrl, label, plot, token, key, unavailable);
    };
    if (reviewedZapdos && key === 'standard') {
      // A one-off supplied photo, clipped in its SVG to preserve the card face.
      // Never fall back to the generic Unlimited photo with the foil cutout.
      const imageUrl = new URL('images/card-variants/fossil-zapdos-15-corrected-foil.svg?v=2', document.baseURI).href;
      loadArtwork(imageUrl,label,plot,token,key,unavailable);
    }
    else if (fossilScan) showEntry(fossilScan);
    else artworkManifest().then(async manifest => {
      if (token !== epoch) return;
      const fallback = Object.hasOwn(manifest,lookupKey) ? manifest[lookupKey] : null;
      if (approvedImageUrl(fallback?.image)) { showEntry(fallback); return; }
      let exact;
      try { exact = await resolveCorpus?.(card,printing,false,ctx.options.map(o=>cardCorpus.uiPrinting(card,o,decodeNamedVariantKey))); } catch (_) {}
      showEntry(exact || fallback);
    });
  }
  function loadArtwork(imageUrl, label, plot, token, key, unavailable) {
    const img = new Image();
    img.alt = ctx.card.name + ' · ' + label;
    img.referrerPolicy = 'no-referrer';
    img.decoding = 'async';
    const settle = (ok) => {
      window.clearTimeout(timer);
      img.onload = img.onerror = null;
      if (token !== epoch) return;
      if (!ok || img.naturalWidth < 10 || img.naturalHeight < 10) {
        unavailable();
        return;
      }
      applyScanOutline(img);
      plot.replaceChildren(img);
      paintedKey = key;
      panel.parentElement.classList.add('variant-artwork-alternate');
      const magnifier = document.getElementById('zoomCardMagnifier');
      if (magnifier?.hidden === false) {
        const enlarged = document.getElementById('zoomCardMagnifierImage');
        if (enlarged) { enlarged.src = imageUrl; enlarged.alt = img.alt; }
      }
      prepareZoomCardShare(ctx.card,imageUrl);
    };
    const timer = window.setTimeout(() => settle(false), 9000);
    img.onload = () => settle(true);
    img.onerror = () => settle(false);
    img.src = imageUrl;
  }
  function choose(index) {
    if (!ctx || zoomCarousel.animating || index < 0 || index >= ctx.options.length || index === selected) return;
    stopZoomAutoplay();
    hideZoomCardMagnifier();
    selected = index;
    paint();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      panel.animate([{opacity:.55}, {opacity:1}], {duration:155, easing:'ease-out'});
  }
  function syncArtworkNote(card) {
    const enabled = !!card;
    if (enabled && !artworkNote) {
      artworkNote = document.createElement('small');
      artworkNote.className = 'variant-artwork-note';
      artworkNote.setAttribute('role', 'status');
      document.getElementById('zoomVariantArea')?.prepend(artworkNote);
    }
    // Reserve the same space for all cards, even single-print cards.
    if (artworkNote) artworkNote.hidden = !enabled;
  }
  function rows(card, container, options, readOnly) {
    syncArtworkNote(card);
    const printings = options.filter(option => option.key !== 'other');
    const slot = front()?.closest('.tcg-carousel-card');
    if (!slot || !card?.id || !printings.length) { clear(); return; }
    const defaultKey = (printings.find(p => p.primary) || printings.find(p => p.key === 'standard') || printings[0]).key;
    const existingKey = ctx?.card.id === card.id && panel?.parentElement === slot ? ctx.options[selected]?.key : null;
    if (!existingKey) clear();
    ctx = {card, options:printings, container, defaultKey};
    selected = Math.max(0, printings.findIndex(p => p.key === (existingKey || defaultKey)));
    if (!panel) {
      panel = document.createElement('div');
      panel.className = 'variant-artwork-layer';
      panel.innerHTML = '<div class="variant-artwork-content"></div><span class="variant-artwork-label" aria-live="polite"></span>';
      slot.append(panel);
    }
    // Card details can arrive after the large view opens. Update the
    // gesture surface even when the same card already has a viewer panel.
    slot.classList.toggle('variant-artwork-eligible', printings.length > 1);
    if (printings.length > 1) container.querySelectorAll('[data-printing-key]').forEach(row => {
      const index = printings.findIndex(p => p.key === row.dataset.printingKey);
      if (index < 0) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.artworkPreview = printings[index].key;
      button.setAttribute('aria-label', 'Show artwork: ' + printings[index].label);
      const item = row.querySelector('.tcg-zoom-variant-option');
      if (!item) return;
      const label = item.querySelector('.tcg-variant-label');
      if (!label) return;
      button.className = item.className;
      button.dataset.variantKind = item.dataset.variantKind;
      button.append(label);
      if (readOnly) item.replaceWith(button);
      else {
        // Tapping a price/label previews; only the separate tick mutates ownership.
        item.classList.add('variant-artwork-ownership');
        const owned = item.getAttribute('aria-pressed') === 'true';
        const action = (owned ? 'Remove collected: ' : 'Mark collected: ') + printings[index].label;
        item.setAttribute('aria-label',action);
        item.title = action;
        item.before(button);
      }
      button.addEventListener('click', event => { event.stopPropagation(); choose(index); });
    });
    paint();
  }
  const ownsTarget = el => !!(ctx?.options.length > 1 && panel?.parentElement?.contains(el) &&
    !el?.closest('button,a') && modal.style.display === 'flex');
  // Capture vertical gestures only on the central artwork. Leave horizontal
  // input to the existing carousel and never listen on the price list.
  view.addEventListener('touchstart', event => {
    gesture = null;
    if (event.touches.length !== 1 || !ownsTarget(event.target)) return;
    const t = event.touches[0];
    gesture = {id:t.identifier,x:t.clientX,y:t.clientY,axis:null};
  }, {capture:true,passive:true});
  const axis = (g, dx, dy) => {
    if (g.axis || Math.max(Math.abs(dx),Math.abs(dy)) < 10) return;
    if (Math.abs(dy) > Math.abs(dx)*1.2) g.axis = 'y';
    else if (Math.abs(dx) > Math.abs(dy)*1.15) g.axis = 'x';
  };
  view.addEventListener('touchmove', event => {
    if (!gesture || event.touches.length !== 1) { gesture = null; return; }
    const t = event.touches[0];
    if (t.identifier !== gesture.id) return;
    axis(gesture,t.clientX-gesture.x,t.clientY-gesture.y);
    if (gesture.axis !== 'y') return;
    zoomCarousel.pointer = null;
    if (event.cancelable) event.preventDefault();
  }, {capture:true,passive:false});
  view.addEventListener('touchend', event => {
    if (!gesture) return;
    const g = gesture; gesture = null;
    const t = Array.from(event.changedTouches).find(t => t.identifier === g.id);
    if (!t) return;
    const dy = t.clientY-g.y;
    axis(g,t.clientX-g.x,dy);
    if (g.axis !== 'y' || Math.abs(dy) < 36) return;
    if (event.cancelable) event.preventDefault();
    zoomCarousel.pointer = null;
    zoomCarousel.ignoreClickUntil = performance.now()+350;
    choose(selected + (dy < 0 ? 1 : -1));
  }, {capture:true,passive:false});
  view.addEventListener('touchcancel', () => {gesture = null;}, {capture:true,passive:true});
  view.addEventListener('keydown', event => {
    if (!ownsTarget(event.target) || !['ArrowUp','ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    choose(selected + (event.key === 'ArrowUp' ? 1 : -1));
  });
  window.zoomVariantArtwork = {
    clear, rows, ownsTarget, syncDefault, defaultSourceFor,
    shareBlockedFor: card => !!(ctx && ctx.card.id === card?.id &&
      ctx.options[selected]?.key !== ctx.defaultKey && ctx.options[selected]?.key !== paintedKey),
    showingAlternate: () => !!(panel?.querySelector('.variant-artwork-content img') || defaultImageFor(front())),
    artworkForMagnifier: () => panel?.querySelector('.variant-artwork-content img') || defaultImageFor(front())
  };
})();
