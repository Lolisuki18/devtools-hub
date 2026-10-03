/**
 * 535 short, common English words (about 9.06 bits of entropy per word) for passphrases.
 * Words are 3–8 lowercase letters and unique, so they are easy to read aloud and type. The list is public by design -
 * a passphrase gets its strength from how many words are drawn at random, not from keeping the list secret.
 */
export const PASSPHRASE_WORDS: readonly string[] = (
  "able acid acorn actor adapt admit adult agent agree ahead alarm album alert alien alley alloy alpha amber ample angel " +
  "angle ankle apple april apron arena argue armor array arrow aside atlas atom attic audio avoid awake award bacon badge " +
  "bagel baker balance bamboo banjo barn basil basket beach beam bean bear beat bench berry bike bird bison blade blank " +
  "blast blend bliss block bloom board boat bonus book boost boots brave bread brick bridge brook broom brush bubble bucket " +
  "buddy build bulb bunny burst cabin cable cactus cake camel candy canoe canyon cargo carpet carrot castle cedar chair " +
  "chalk charm chase cheese cherry chess chief child chime cider circle civic claim clay clean clever cliff climb clock " +
  "cloud clover coach cobra cocoa coconut coin comet comic coral cotton couch cove crane crayon cream creek crisp crown " +
  "crumb cubic cup curve cycle daily daisy dance dawn delta denim desert desk diary diner disk dock dolphin donut dove " +
  "dragon drift drum dune eagle early earth easel echo edge elbow elder elf ember emerald empty enjoy entry equal essay " +
  "event exact extra fable fabric face fairy falcon fame fancy farm feast fern ferry field fiery film final finch fire " +
  "first fish flame flash fleet flint float flock flood floor flour flute foam focus fog forest fossil fox frame fresh " +
  "frost fruit fudge galaxy garden garlic gate gear gentle giant ginger glacier glad glass glide globe glove glow goat " +
  "gold gorilla grace grain grape grass green grid grove guard guest guide guitar habit hammer harbor harvest hawk hazel " +
  "heart hedge helmet herb heron hill honey hood hope horn hotel house humble hunter icon igloo image index iris iron " +
  "island ivory ivy jacket jade jelly jewel jigsaw joke journey joy judge juice jungle junior kayak keen kettle key " +
  "kind king kiosk kite kitten kiwi knight knob koala label ladder lagoon lake lamp lance lark laser latch laugh lava " +
  "lawn leaf lemon lens level light lily lime linen lion liquid llama lobby lotus lucky lunar lunch lynx magic magnet " +
  "mango maple marble market mason meadow medal melon mint mirror mist model moment moon moose motor mound mouse movie " +
  "music nacho napkin navy nectar nest night noble noodle north novel nutmeg oasis ocean olive onion opal orbit orchid " +
  "otter outer oval oxygen paddle page paint palm panda paper parade parrot pasta patch peace peach pearl pebble pecan " +
  "pencil penny pepper piano pilot pine pixel pizza planet plum poet polar pond poppy porch prism pulse puma puppy " +
  "puzzle quail quartz queen quest quiet quill quilt rabbit radar radio rain ranch raven reef relay ribbon ridge river " +
  "robin rocket rose round royal ruby rustic saddle safari sage sail salad salmon sand scarf scout seal shade shark " +
  "sheep shell shine shore silk silver sketch skill sled slope smile snack snow solar sonic sound spark spice spider " +
  "spoon spring spruce square squid stable star steam stone storm story stream sugar summit sunny swan sweet swift " +
  "table tango teal tempo tent thumb tiger timber toast tomato torch tower trail train tulip tunnel turtle twig umbrella " +
  "unity urban valley velvet vessel video village vine violet vivid voice wagon walnut water wave wheat willow window " +
  "winter wolf wonder wood yacht yarn yellow yogurt zebra zenith zesty zigzag zone"
).split(" ");
