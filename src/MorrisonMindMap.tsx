import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Divider,
  Grid,
  H1,
  H2,

  Pill,
  Row,
  Select,
  Stack,
  Table,
  Text,
  TextArea,
  TextInput,
  useCanvasState,
  useHostTheme,
} from "cursor/canvas";
import { useEffect, useState, type CSSProperties } from "react";

type ThemeName = "memory" | "identity" | "community" | "trauma" | "history";
type ViewMode = "universe" | "ai";
type ConnectionType = "motif" | "character" | "theme" | "style" | "symbol";

interface ThemeData {
  name: string;
  description: string;
  quotes: Array<{ text: string; source: string; work: string }>;
  characters: Array<{ name: string; work: string; connection: string }>;
  moments: Array<{ event: string; work: string }>;
}

interface Contribution {
  id: string;
  name: string;
  theme: ThemeName;
  insight: string;
  timestamp: number;
}

interface IntertextualConnection {
  id: string;
  work1: string;
  work2: string;
  connectionType: ConnectionType;
  title: string;
  description: string;
  addedBy?: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "morrison";
  text: string;
  timestamp: number;
}

interface UniverseBook {
  id: string;
  title: string;
  year: number;
  color: string;
  description: string;
  appearances: UniverseAppearance[];
}

interface UniverseAppearance {
  book: string;
  text: string;
  scene?: string;
}

interface UniverseNode {
  id: string;
  label: string;
  color: string;
  description: string;
  appearances: UniverseAppearance[];
}

interface UniverseContribution {
  id: string;
  itemId: string;
  text: string;
  author: string;
  timestamp: string;
}

interface UniverseDetailItem {
  id: string;
  color: string;
  description: string;
  appearances: UniverseAppearance[];
  title?: string;
  label?: string;
  year?: number;
}

const themeData: Record<ThemeName, ThemeData> = {
  memory: {
    name: "Memory",
    description:
      "How personal and collective memory shapes identity, love, and survival across generations. Morrison treats memory not as passive recall but as 'rememory'—an active force that can possess, wound, and redeem.",
    quotes: [
      { text: "Beloved, she my daughter. She mine.", source: "Sethe", work: "Beloved" },
      { text: "We loved you. You were loved.", source: "Nobel Lecture", work: "The Source of Self-Regard" },
      { text: "If a house burns down, it's gone, but the place—the picture of it—stays, and not just in my rememory, but out there, in the world.", source: "Sethe to Denver", work: "Beloved" },
      { text: "She had been looking all along for a friend, and it took her a while to discover that a lover was not a comrade.", source: "Narrator", work: "Sula" },
      { text: "I'm me. I'm not their daughter. I'm not Nel. I'm me. Me.", source: "Nel Wright", work: "Sula" },
      { text: "It is sheer good fortune to miss somebody long before they leave you.", source: "Epigraph", work: "Sula" },
      { text: "Sydney's most vivid dreams were the red rusty Baltimore of 1921. The fish, the trees, the music, the horses' harnesses.", source: "Narrator", work: "Tar Baby" },
    ],
    characters: [
      { name: "Sethe", work: "Beloved", connection: "Haunted by memory of her murdered daughter; the past is daily reality that refuses to stay gone." },
      { name: "Denver", work: "Beloved", connection: "Shaped by stories of a past she never witnessed; memory becomes inheritance." },
      { name: "Frank Money", work: "Home", connection: "PTSD and war memories drive his return journey South; only confession releases him." },
      { name: "Bride (Lula Ann)", work: "God Help the Child", connection: "Childhood trauma reshapes her adult self; body regresses when memory is denied." },
      { name: "Nel Wright", work: "Sula", connection: "Twenty-five years to realize she mourned Sula, not Jude—memory reframes everything." },
      { name: "Paul D", work: "Beloved", connection: "Carries memories locked in a 'tobacco tin' heart; Beloved forces them open." },
      { name: "Sydney", work: "Tar Baby", connection: "Dreams of Baltimore 1921 every night without knowing it refreshes him—memory as unconscious sustenance." },
    ],
    moments: [
      { event: 'Sethe\'s "chokecherry tree" scar is described as living memory on her back—others read her history before she can speak it.', work: "Beloved" },
      { event: "Frank's recurring memory of the Korean girl while returning South—trauma returns unbidden.", work: "Home" },
      { event: "Bride confronts her mother Sweetness about childhood neglect—naming what happened begins healing.", work: "God Help the Child" },
      { event: "Nel's final cry: 'We was girls together'—grief delayed is grief multiplied.", work: "Sula" },
      { event: "The Clearing where Baby Suggs preached becomes a site of collective memory and healing.", work: "Beloved" },
      { event: "Margaret's secret abuse of Michael emerges at Christmas dinner—buried family history explodes into the open.", work: "Tar Baby" },
    ],
  },
  identity: {
    name: "Identity",
    description:
      "How names, ancestry, embodiment, and self-definition are contested in hostile social worlds. Morrison explores identity as something made, unmade, and stolen—never simply given.",
    quotes: [
      { text: "You wanna fly, you got to give up the shit that weighs you down.", source: "Pilate", work: "Song of Solomon" },
      { text: "She had been looking all along for a friend, and it took her a while to discover that a lover was not a comrade and could never be.", source: "Narrator", work: "Sula" },
      { text: "It's a bad word, 'belong.' Especially when you put it with somebody you love.", source: "Narrator", work: "Love" },
      { text: "Freeing yourself was one thing; claiming ownership of that freed self was another.", source: "Narrator", work: "Beloved" },
      { text: "What you do to children matters. And they might never forget.", source: "Sweetness", work: "God Help the Child" },
      { text: "The fathers may soar / And the children may know their names.", source: "Epigraph", work: "Song of Solomon" },
      { text: "He had no things to gather—no book of postage stamps, no razor blade or key to any door.", source: "Narrator", work: "Tar Baby" },
    ],
    characters: [
      { name: "Milkman Dead", work: "Song of Solomon", connection: "Journey from selfishness to self-discovery through ancestral recovery—learns to surrender to the air." },
      { name: "Sula Peace", work: "Sula", connection: "Radical self-invention; makes herself up rather than accepting given roles." },
      { name: "Pecola Breedlove", work: "The Bluest Eye", connection: "Destroyed by internalized white beauty standards—wants blue eyes to become visible." },
      { name: "Bride", work: "God Help the Child", connection: "Reinvents herself from Lula Ann to Bride; body regresses when identity is built on denial." },
      { name: "Pilate Dead", work: "Song of Solomon", connection: "Without a navel, she exists outside social order—her exclusion becomes her freedom." },
      { name: "Shadrack", work: "Sula", connection: "Creates National Suicide Day to give death a place—ordering chaos becomes identity." },
      { name: "Jadine (Jade)", work: "Tar Baby", connection: "Educated by whites, modeling in Europe—her sophistication costs her ancestral connection." },
      { name: "Son", work: "Tar Baby", connection: "Owns nothing, needs nothing—his freedom is total and therefore homeless." },
    ],
    moments: [
      { event: "Milkman's leap/flight at the novel's end—surrendering to the air means trusting ancestry.", work: "Song of Solomon" },
      { event: "Sula's return to the Bottom after ten years—the town needs her as villain to know itself.", work: "Sula" },
      { event: "Pecola's descent into madness, believing she has blue eyes—the self splits to survive.", work: "The Bluest Eye" },
      { event: "Bride stripping away makeup and artifice—identity stripped to essentials.", work: "God Help the Child" },
      { event: "Claudia dismembering white baby dolls—rejecting imposed beauty standards.", work: "The Bluest Eye" },
      { event: "Jadine on the sealskin coat, naked, pressing herself into luxury—identity as surface, sensation, capital.", work: "Tar Baby" },
    ],
  },
  community: {
    name: "Community",
    description:
      "How communities nurture, discipline, exclude, and survive under pressure. Morrison shows community as both refuge and prison—the collective can save or devour the individual.",
    quotes: [
      {
        text: "In this here place, we flesh; flesh that weeps, laughs; flesh that dances on bare feet in grass. Love it. Love it hard.",
        source: "Baby Suggs",
        work: "Beloved",
      },
      { text: "They shoot the white girl first. With the rest they can take their time.", source: "Opening line", work: "Paradise" },
      { text: "What's the world for if you can't make it up the way you want it?", source: "Sula", work: "Sula" },
      { text: "A sleepless woman could always rise from her bed, wrap a shawl around her shoulders and sit on the steps in the moonlight... Nothing for ninety miles around thought she was prey.", source: "Narrator", work: "Paradise" },
      { text: "The Bottom. Where planting was backbreaking, where the soil slid down and washed away the seeds.", source: "Narrator", work: "Sula" },
      { text: "We have a future here, as well as a past, and I tell you I can't pick up and move in with some strange new white folks at my age.", source: "Ondine", work: "Tar Baby" },
    ],
    characters: [
      { name: "Baby Suggs", work: "Beloved", connection: "Spiritual leader whose sermons in the Clearing call the community to love their flesh." },
      { name: "Eva Peace", work: "Sula", connection: "Fierce matriarch who rules from her third-floor room—love expressed through control." },
      { name: "The Convent Women", work: "Paradise", connection: "Alternative community of outcasts; their bodies tracing the cellar floor reclaims selfhood." },
      { name: "The founders of Ruby", work: "Paradise", connection: "Carrying the 'Disallowing'—rejected by lighter-skinned Blacks, they build a town that excludes." },
      { name: "L", work: "Love", connection: "Silent observer and moral center; her humming frames the community's story." },
      { name: "The women who save Sethe", work: "Beloved", connection: "Thirty women come singing to exorcise Beloved—community corrects its own abandonment." },
      { name: "Sydney & Ondine", work: "Tar Baby", connection: "A micro-community of service—their dignity depends on a household they do not own." },
    ],
    moments: [
      { event: "Baby Suggs's sermons in the Clearing—calling people to love their own flesh in a world that doesn't.", work: "Beloved" },
      { event: "The women of the community coming to save Sethe from Beloved—collective action defeats the ghost.", work: "Beloved" },
      { event: "The attack on the Convent by Ruby's men—a community destroys what it cannot control.", work: "Paradise" },
      { event: "The Bottom community's response to Sula's death—without their devil, they fall apart.", work: "Sula" },
      { event: "National Suicide Day becomes woven into the fabric of community life.", work: "Sula" },
      { event: "The Christmas dinner confrontation at L'Arbe de la Croix—class, race, and secrets explode the household 'community.'", work: "Tar Baby" },
    ],
  },
  trauma: {
    name: "Trauma",
    description:
      "How violence persists across bodies and generations, and how healing remains partial but possible. Morrison shows trauma as never private—it moves between bodies, across time, demanding witness.",
    quotes: [
      { text: "Freeing yourself was one thing, claiming ownership of that freed self was another.", source: "Narrator", work: "Beloved" },
      { text: "Love is never any better than the lover.", source: "Narrator", work: "The Bluest Eye" },
      { text: "What you do to children matters. And they might never forget.", source: "Sweetness", work: "God Help the Child" },
      { text: "You can't own a human being. You can't lose what you don't own.", source: "Paul D", work: "Beloved" },
      { text: "It's gonna hurt, now. Anything dead coming back to life hurts.", source: "Amy Denver", work: "Beloved" },
      { text: "She is a friend of my mind. She gather me, man. The pieces I am, she gather them and give them back to me in all the right order.", source: "Paul D about Sethe", work: "Beloved" },
      { text: "One of her daughters died at eighteen either of sitting on wet grass and catching 'cold in the womb' or of the blackberry cobbler she ate the night before.", source: "Narrator", work: "Tar Baby" },
    ],
    characters: [
      { name: "Sethe", work: "Beloved", connection: "Kills her daughter to save her from slavery—the act that cannot be explained or forgiven, only borne." },
      { name: "Paul D", work: "Beloved", connection: "Carries the 'tobacco tin' of locked-away horrors; Beloved's return forces the tin open." },
      { name: "Cholly Breedlove", work: "The Bluest Eye", connection: "Humiliated by white men during his first sexual experience—the wound resurfaces as violence against Pecola." },
      { name: "Cee", work: "Home", connection: "Medical experimentation destroys her womb; the women of Lotus teach her to claim her body." },
      { name: "Sweetness", work: "God Help the Child", connection: "Colorism becomes protection becomes wound—passes rejection to her daughter as survival." },
      { name: "Eva Peace", work: "Sula", connection: "Burns her son Plum alive because she cannot watch him crawl back into her womb seeking escape." },
      { name: "Margaret Street", work: "Tar Baby", connection: "Abused her son Michael as a child—the secret poisons every relationship in the household." },
    ],
    moments: [
      { event: "The infanticide and its haunting aftermath—'thick love' that exceeds every boundary.", work: "Beloved" },
      { event: "Cholly's rape of Pecola—past humiliation explodes into present violence.", work: "The Bluest Eye" },
      { event: "Frank rescuing Cee from Dr. Beau's experiments—the state weaponizes Black bodies.", work: "Home" },
      { event: "Bride's body regressing—trauma insists on embodiment when denied language.", work: "God Help the Child" },
      { event: "Paul D's memories of the chain gang and Alfred, Georgia—singing to stay alive.", work: "Beloved" },
      { event: "Eva descending on crutches to set Plum's bed ablaze—maternal love at its limit.", work: "Sula" },
      { event: "Ondine confronts Margaret about her abuse of Michael—the household's founding secret exposed.", work: "Tar Baby" },
    ],
  },
  history: {
    name: "History",
    description:
      "How Morrison treats history as lived force: ancestral, national, and linguistic. History in Morrison is never backdrop—it enters the body, shapes the land, and demands reckoning.",
    quotes: [
      { text: "If you surrendered to the air, you could ride it.", source: "Pilate", work: "Song of Solomon" },
      {
        text: "We die. That may be the meaning of life. But we do language. That may be the measure of our lives.",
        source: "Nobel Lecture",
        work: "The Source of Self-Regard",
      },
      { text: "Disallowing is not choosing.", source: "Narrative frame", work: "Paradise" },
      { text: "Sixty Million and more.", source: "Dedication", work: "Beloved" },
      { text: "O Sugarman done fly away / Sugarman done gone / Sugarman cut across the sky / Sugarman gone home.", source: "Children's song", work: "Song of Solomon" },
      { text: "A writer's life and work are not a gift to mankind; they are its necessity.", source: "Peril", work: "The Source of Self-Regard" },
      { text: "He was gazing at the shore of an island that, three hundred years ago, had struck slaves blind the moment they saw it.", source: "Narrator", work: "Tar Baby" },
    ],
    characters: [
      { name: "Pilate Dead", work: "Song of Solomon", connection: "Keeper of family history; carries bones and songs across decades without knowing their meaning." },
      { name: "Macon Dead Sr.", work: "Song of Solomon", connection: "Rejects ancestral roots for material success—names his son after the man who shot their father." },
      { name: "The founders of Ruby", work: "Paradise", connection: "Carrying the trauma of the Disallowing—build purity to avoid rejection, become what rejected them." },
      { name: "Sixo", work: "Beloved", connection: "Connection to African heritage; stops speaking English because 'there was no future in it.'" },
      { name: "Robert Smith", work: "Song of Solomon", connection: "His leap from Mercy Hospital opens the novel—historical despair turned into attempted flight." },
      { name: "The blind horsemen", work: "Tar Baby", connection: "Mythic figures—slaves who went blind rather than see their captivity; they still ride the island's hills." },
    ],
    moments: [
      { event: "The Flying African myth and Milkman learning his ancestry—Solomon flew back to Africa, leaving behind song and children.", work: "Song of Solomon" },
      { event: "The Middle Passage imagery throughout the novel—Beloved represents sixty million and more.", work: "Beloved" },
      { event: "The history of Ruby and the 8-rock families—'blue-black' skin as both wound and badge.", work: "Paradise" },
      { event: "Baby Suggs's reflections on what slavery stole: eight children, and she can only remember one loved the burned bottom of bread.", work: "Beloved" },
      { event: "Morrison's Nobel Lecture on the power of language—'oppressive language does more than represent violence; it is violence.'", work: "The Source of Self-Regard" },
      { event: "The children singing Sugarman as Robert Smith leaps—history passed down in games and rhymes.", work: "Song of Solomon" },
      { event: "Isle des Chevaliers' destroyed landscape—the river 'ran every which way' after colonizers 'folded the earth where there had been no fold.'", work: "Tar Baby" },
    ],
  },
};

const seededConnections: IntertextualConnection[] = [
  // ═══════════════════════════════════════════════════════════════════
  // I. SHARED GEOGRAPHY — Morrison's Derry/Castle Rock/Keystone Earth
  // ═══════════════════════════════════════════════════════════════════
  { id: "geo-ohio-river", work1: "Beloved", work2: "Sula", connectionType: "motif", title: "The Ohio River (Morrison's Beam)", description: "The Ohio River is Morrison's central axis. In Beloved it separates slave Kentucky from 'free' Cincinnati — Sethe crosses it in labor, Denver is born on it, Beloved may rise from it. In Sula, the Bottom sits above Medallion, Ohio — the river valley defines the town's racial geography. The same water system connects both novels' worlds. Morrison's Ohio is King's Mid-World — every story radiates from it." },
  { id: "geo-ohio-corridor", work1: "Sula", work2: "The Bluest Eye", connectionType: "motif", title: "Ohio Industrial Corridor", description: "The Bottom (Medallion) and Lorain are both Ohio towns where Black communities exist under identical pressures: steel-era economics, informal Jim Crow, proximity to Lake Erie. Morrison grew up in Lorain. These towns are the same world — characters from The Bluest Eye could walk to the Bottom. Like King's Castle Rock and Derry, they share a state, an era, and a moral ecology." },
  { id: "geo-south-as-origin", work1: "Beloved", work2: "Home", connectionType: "motif", title: "The South (Morrison's Dark Tower)", description: "Sweet Home (Kentucky), Lotus (Georgia), Shalimar (Virginia), Eloe (Florida) — every Morrison protagonist's origin is Southern. The South is where the wound was made. Characters flee it and must return. Frank Money goes back to Lotus; Milkman goes back to Shalimar; Son carries Eloe inside him. The South is Morrison's Dark Tower — the place all stories converge on." },
  { id: "geo-caribbean", work1: "Tar Baby", work2: "Beloved", connectionType: "motif", title: "The Caribbean (Middle Passage Endpoint)", description: "Isle des Chevaliers in Tar Baby is the Caribbean endpoint of the slave trade — blind horsemen ride its hills, the island itself was built on enslaved labor. Beloved's 'Sixty Million and more' dedication points to the same water. The Caribbean connects to the Ohio River through the Atlantic system. Morrison maps the entire geography of the Passage." },
  { id: "geo-convent-clearing", work1: "Paradise", work2: "Beloved", connectionType: "motif", title: "Sacred Female Spaces", description: "The Convent (Paradise) and the Clearing (Beloved) serve identical functions: spaces where women do spiritual work outside patriarchal authority. Baby Suggs preaches in the Clearing — 'Love your flesh.' Consolata leads the women to trace their bodies on the Convent floor. Both spaces are attacked — the community shuns the Clearing; Ruby's men assault the Convent. Morrison keeps rebuilding and destroying the same sacred space." },

  // ═══════════════════════════════════════════════════════════════════
  // II. CHARACTER CROSSOVER WEB — Morrison's Randall Flagg / Ka-tet
  // ═══════════════════════════════════════════════════════════════════
  { id: "arch-flagg", work1: "Beloved", work2: "Love", connectionType: "character", title: "The Dead Patriarch (Morrison's Flagg)", description: "Bill Cosey (Love), Schoolteacher (Beloved), Valerian Street (Tar Baby), Macon Dead Sr. (Song of Solomon), Ruby's founding fathers (Paradise) — the same archetype across five novels. A man whose authority outlasts his life or presence, controlling women and communities from beyond death or absence. Like King's Flagg, he appears in different forms but always serves the same function: the enemy who keeps returning." },
  { id: "arch-ka-tet-healers", work1: "Beloved", work2: "Home", connectionType: "character", title: "The Healing Women (Morrison's Ka-tet)", description: "Baby Suggs (Beloved), Pilate (Song of Solomon), the women of Lotus (Home), Consolata (Paradise), Ajax's mother (Sula) — these women form Morrison's version of King's ka-tet. They carry knowledge that predates Western medicine. They heal through touch, song, attention, and commanding the body to live. Every novel has at least one. They are always in danger." },
  { id: "arch-abandoned-child", work1: "The Bluest Eye", work2: "God Help the Child", connectionType: "character", title: "The Abandoned Child (Morrison's Danny Torrance)", description: "Pecola (The Bluest Eye), Beloved (Beloved), Bride/Lula Ann (God Help the Child), Cee (Home), the Convent women (Paradise), Heed (Love) — Morrison's most recurring figure. Each is a child damaged by the adults who should protect them. Like King's Danny Torrance, the child carries the psychic wound of the family. Morrison keeps asking: who is responsible? The answer is always: everyone." },
  { id: "arch-dangerous-free-woman", work1: "Sula", work2: "Paradise", connectionType: "character", title: "The Dangerous Free Woman", description: "Sula (Sula), Pilate (Song of Solomon), Consolata (Paradise), Hannah Peace (Sula), Jadine (Tar Baby), Bride (God Help the Child) — women who live by their own rules and terrify the community. Morrison never condemns them. She shows the cost. Freedom without community is exile; community without freedom is death. This is her central character dialectic, present in every novel." },
  { id: "arch-man-who-leaves", work1: "Sula", work2: "Song of Solomon", connectionType: "character", title: "The Man Who Leaves", description: "Solomon (Song of Solomon), BoyBoy (Sula), Cholly (The Bluest Eye), Jude (Sula), Ajax (Sula), Son (Tar Baby), Halle (Beloved) — men who leave. Solomon's flight is BOTH glorious and devastating. Cholly's violence is traced to his own abandonment. Morrison never simply condemns these men. She asks: what breaks a man so badly he cannot stay? The Middle Passage was the original leaving." },
  { id: "arch-haunted-veteran", work1: "Sula", work2: "Home", connectionType: "character", title: "The Haunted Veteran", description: "Shadrack (Sula, WWI), Paul D (Beloved, slavery's war), Frank Money (Home, Korea), Plum (Sula, WWI) — men broken by war who bring the violence home. Unlike King's traumatized vets, Morrison's don't become monsters — they become ghosts of themselves. Shadrack invents National Suicide Day; Frank can't stop seeing the Korean girl; Paul D locks his heart in a tobacco tin. Each novel's veteran carries the same wound in a different war." },
  { id: "arch-community-chorus", work1: "Sula", work2: "Paradise", connectionType: "character", title: "The Community as Character", description: "The Bottom (Sula), Lorain (The Bluest Eye), the freed community around 124 (Beloved), Ruby (Paradise), Cosey's circle (Love) — Morrison's communities are never backdrop. They are ACTORS. They gossip, judge, scapegoat, save, and participate in destruction. They are never innocent. Like King's small towns (Castle Rock, Derry), they have personality, moral ecology, and capacity for evil." },
  { id: "arch-matriarch-destroyer", work1: "Beloved", work2: "Sula", connectionType: "character", title: "The Matriarch Who Destroys to Save", description: "Sethe kills Beloved (Beloved). Eva burns Plum (Sula). Sweetness rejects Bride (God Help the Child). Ondine slaps Jadine (Tar Baby). Morrison's most controversial archetype. She refuses to condemn OR justify these women. The question she keeps asking: what kind of world makes a mother believe destruction is love? The answer: the world the Middle Passage made." },
  { id: "arch-girl-pair", work1: "Sula", work2: "Love", connectionType: "character", title: "The Girl-Pair (Morrison's Twinning)", description: "Nel + Sula (Sula), Heed + Christine (Love), Denver + Beloved (Beloved), Claudia + Frieda (The Bluest Eye) — pairs of girls whose intimacy is broken by the adult world. This is Morrison's most personal pattern. She said Nel and Sula are 'two halves of the same person.' Heed and Christine spend decades fighting over a man who damaged them both as children. The girl-pair is always split by men, class, or violence — and the loss is always mourned too late." },

  // ═══════════════════════════════════════════════════════════════════
  // III. TRAVELING OBJECTS — Morrison's Breakers / Pizza Planet Truck
  // ═══════════════════════════════════════════════════════════════════
  { id: "obj-water", work1: "Beloved", work2: "Sula", connectionType: "symbol", title: "Water (The Same Water)", description: "The Ohio River (Beloved). Chicken Little's river (Sula). Beloved rising from the stream. The Caribbean surrounding Isle des Chevaliers (Tar Baby). Piedade singing on the shore (Paradise). The water-lady pushing Son (Tar Baby). Cee's healing baths (Home). It is ALL the same water — the water of the Middle Passage, the water that carried the ships, the water that swallowed the dead. Morrison's water is King's Todash Darkness — the substance between worlds." },
  { id: "obj-fire", work1: "Sula", work2: "Paradise", connectionType: "symbol", title: "Fire (Love at Its Limit)", description: "Eva burns Plum (Sula). Hannah burns (Sula). Sixo burns at Sweet Home while laughing (Beloved). The assault on the Convent (Paradise). Frank's internal fire (Home). Morrison's fire is always love at its limit — Eva burns Plum because she loves him too much to watch him die slowly. Fire is also what the powerful use to destroy knowledge. It appears in 7+ novels." },
  { id: "obj-milk", work1: "Beloved", work2: "Song of Solomon", connectionType: "symbol", title: "Stolen Milk (The First Theft)", description: "Sethe's stolen milk (Beloved) — 'And they took my milk!' Milkman's NAME (Song of Solomon) — Ruth nurses him too long. Eva feeds her children with nothing (Sula). Sweetness's revulsion at nursing Bride (God Help the Child). Milk is the substance of maternal care — and slavery's first theft was separating nursing mothers from infants. Every time milk appears in Morrison, the Middle Passage is present. This is her 'Pizza Planet truck.'" },
  { id: "obj-trees", work1: "Beloved", work2: "Sula", connectionType: "symbol", title: "Trees (The Witnesses)", description: "Sethe's chokecherry tree scar (Beloved). The tree over the river where Chicken Little falls (Sula). The Clearing surrounded by trees (Beloved). Pilate's home (Song of Solomon). The champion daisy trees mourning their fallen (Tar Baby). Trees in Morrison are WITNESSES. They record. The chokecherry tree is both wound and living record. Trees make the slave ship's timber into something that watches and remembers." },
  { id: "obj-scars", work1: "Beloved", work2: "Song of Solomon", connectionType: "symbol", title: "Scars & Marks (Body as Archive)", description: "Sethe's tree scar (Beloved). Sula's birthmark (Sula). Beloved's throat scar (Beloved). Pilate's missing navel (Song of Solomon). Frank's invisible PTSD wound (Home). Bride's regressing body (God Help the Child). The body in Morrison is a historical document. Scars are texts — they record what happened and make it readable. 7+ novels carry this motif. It is Morrison's equivalent of King's recurring 'ka' marks." },
  { id: "obj-houses", work1: "Beloved", work2: "Sula", connectionType: "symbol", title: "Haunted Houses (Morrison's Overlook Hotel)", description: "124 Bluestone Road — 'spiteful, loud, quiet' (Beloved). Eva's impossible house (Sula). The Convent (Paradise). Cosey's Hotel (Love). The Breedlove storefront (The Bluest Eye). L'Arbe de la Croix (Tar Baby). EVERY Morrison novel has a house that IS a character. King has the Overlook; Morrison has a whole real estate portfolio of haunted, breathing, judging structures. 124 is the paradigm — it shakes, it ages decades in a sentence, it absorbs and emits history." },
  { id: "obj-color", work1: "The Bluest Eye", work2: "God Help the Child", connectionType: "symbol", title: "Color as Violence", description: "Blue eyes (The Bluest Eye). Blue-black skin (God Help the Child). Baby Suggs's request for 'a little color' (Beloved). The 8-rock families' blue-black skin (Paradise). Sula's color-shifting birthmark (Sula). Color is NEVER neutral in Morrison — it carries moral weight, social hierarchy, and the entire history of the Passage. This connects 6+ novels at the deepest level." },
  { id: "obj-songs", work1: "Song of Solomon", work2: "Beloved", connectionType: "symbol", title: "Songs That Carry History", description: "The Solomon song (Song of Solomon) — children still sing it centuries later. Baby Suggs's sermons (Beloved). L's humming (Love). Pilate's singing (Song of Solomon). Shadrack's ritual chanting (Sula). Songs in Morrison carry what speech cannot — they transmit history across generations without the singer knowing the full meaning. Like King's turtle (Maturin) or Pixar's memories (Inside Out), songs are the connective tissue of Morrison's universe." },
  { id: "obj-hair", work1: "Song of Solomon", work2: "God Help the Child", connectionType: "symbol", title: "Hair (The Beauty-Standard Weapon)", description: "Hagar's fatal beauty ritual — she buys products to make herself 'pretty enough' for Milkman and it kills her (Song of Solomon). Jadine's European styling (Tar Baby). Bride's self-created image (God Help the Child). Shirley Temple curls (The Bluest Eye). Sula cutting her braid as threat (Sula). Hair is where colorism becomes material practice — Morrison tracks how the beauty industry continues the Passage's body-violence across 5 novels." },

  // ═══════════════════════════════════════════════════════════════════
  // IV. UNIFIED TIMELINE — Morrison's All-World / Pixar Timeline
  // ═══════════════════════════════════════════════════════════════════
  { id: "time-passage", work1: "Beloved", work2: "Tar Baby", connectionType: "theme", title: "The Middle Passage (The Origin Event)", description: "Morrison never sets a novel DURING the Middle Passage — it is 'not a story to pass on.' But EVERY novel is ABOUT it. Beloved's 'Sixty Million and more.' Solomon flew BACK across it. The blind horsemen of Isle des Chevaliers went blind rather than see their captivity. Ruby's founding families carry its memory as scripture. The Passage is Morrison's Big Bang — the event before all events, like King's Prim or Pixar's asteroid." },
  { id: "time-reconstruction", work1: "Beloved", work2: "Song of Solomon", connectionType: "theme", title: "Reconstruction Era (1865-1900)", description: "Beloved is set 1873 — 'freedom' that isn't free. Macon Dead I was killed for his land ~1890s. The 8-rock families begin their migration from Mississippi. Baby Suggs's community exists in this fragile post-war window. This is the era of false promise — every later novel's wound originates here. Morrison tracks how Reconstruction's failure generated everything that follows." },
  { id: "time-jim-crow", work1: "Sula", work2: "The Bluest Eye", connectionType: "theme", title: "Jim Crow / Great Migration (1900-1950s)", description: "Morrison's most densely populated era. Sula (1919-1965), The Bluest Eye (1940-41), Song of Solomon (1930s-60s), Ruby founded ~1950, Love's hotel thrives in the 40s-50s, Home's Korea. Five novels are set primarily here. Shadrack returns from WWI. Milkman is born. The Breedloves suffer. This is Morrison's Yoknapatawpha — her most fully mapped historical territory." },
  { id: "time-civil-rights", work1: "Song of Solomon", work2: "Tar Baby", connectionType: "theme", title: "Civil Rights & Aftermath (1960s-80s)", description: "Guitar's Seven Days operate during the civil rights era. The Bottom is destroyed by 'progress.' Ruby's generational conflict maps 1960s-70s Black Power debates. Tar Baby (~1979-80) shows post-civil-rights disillusionment. Son and Jadine's conflict is partly generational — he carries the 60s, she carries the 80s. Morrison tracks what 'freedom' actually produced." },
  { id: "time-contemporary", work1: "God Help the Child", work2: "Home", connectionType: "theme", title: "Contemporary America (2000s-2010s)", description: "Morrison's last novels demonstrate the Passage's wound is NOT historical — it is active, present, and still producing damaged children. Bride works in cosmetics in the 2010s. Home (published 2012) addresses contemporary America's relationship to veterans. The Source of Self-Regard collects essays spanning 1970s-2019. Morrison's timeline runs from the Middle Passage to the present without a single break." },

  // ═══════════════════════════════════════════════════════════════════
  // V. CROSS-TEXT QUOTE ECHOES — Morrison's Ka / 'All things serve the Beam'
  // ═══════════════════════════════════════════════════════════════════
  { id: "quote-not-pass-on", work1: "Beloved", work2: "Paradise", connectionType: "motif", title: "'Not a Story to Pass On' / 'They Shoot the White Girl First'", description: "Beloved ends: 'This is not a story to pass on.' Paradise opens: 'They shoot the white girl first.' Both are Morrison's signature move — the opening/closing line that refuses to explain itself. Both demand the reader hold contradiction: the story MUST be told AND cannot be told. The violence IS named AND will never be resolved. These two lines are the alpha and omega of Morrison's universe." },
  { id: "quote-flesh", work1: "Beloved", work2: "Home", connectionType: "motif", title: "'Love Your Flesh' / 'Here Stands a Man'", description: "Baby Suggs: 'Here in this here place, we flesh; flesh that weeps, laughs; flesh that dances on bare feet in grass. Love it. Love it hard.' Frank Money: 'Here stands a man.' Both are declarations of self-possession against a world designed to deny it. Baby Suggs speaks to the community; Frank speaks to himself. Same sermon, 150 years apart. The Clearing and Lotus are the same place." },
  { id: "quote-best-thing", work1: "Beloved", work2: "Song of Solomon", connectionType: "motif", title: "'You Your Best Thing' / 'If You Surrendered to the Air'", description: "Paul D to Sethe: 'You your best thing, Sethe. You are.' Pilate: 'If you surrendered to the air, you could ride it.' Both are Morrison's version of resolution — never guaranteed, never easy, always partial. Self-possession in a world built to deny you selfhood. These lines rhyme across novels the way King's 'ka' rhymes across the Dark Tower series." },
  { id: "quote-rememory", work1: "Beloved", work2: "Sula", connectionType: "motif", title: "Rememory / 'We Was Girls Together'", description: "Sethe: 'What I remember is a picture floating around outside my head.' Nel: 'We was girls together.' Both are about memory's refusal to stay in the past. Sethe's rememory means the past exists in SPACE; Nel's grief means the past waited 25 years to be felt. Morrison's single most important concept — that memory is not passive recall but an active, material force — connects every novel she wrote." },
  { id: "quote-belonging", work1: "Love", work2: "Beloved", connectionType: "motif", title: "'Belong Is a Bad Word' / 'Beloved, She Mine'", description: "Love: 'It's a bad word, belong. Especially when you put it with somebody you love.' Beloved: 'Beloved, she my daughter. She mine.' Morrison keeps circling the ownership paradox — you cannot own a person, but love IS a form of claiming. Sethe's 'thick love' and Cosey's possessive orbit are the same force viewed from different angles." },
  { id: "quote-ugliness", work1: "The Bluest Eye", work2: "God Help the Child", connectionType: "motif", title: "'All Our Waste' / 'She Scared Me'", description: "The Bluest Eye: 'All of our waste which we dumped on her and which she absorbed.' God Help the Child: 'She looked so... so black she scared me.' Both describe how communities project their self-hatred onto their most vulnerable. Pecola absorbs Lorain's shame; Bride absorbs Sweetness's. 45 years between these novels and the mechanism is identical." },

  // ═══════════════════════════════════════════════════════════════════
  // VI. STRUCTURAL DNA — Morrison's Narrative Techniques Across Career
  // ═══════════════════════════════════════════════════════════════════
  { id: "dna-deferred-revelation", work1: "Beloved", work2: "Home", connectionType: "style", title: "Deferred Revelation (The Circling)", description: "Morrison NEVER gives you the worst thing first. In Beloved, the infanticide is circled, approached, retreated from. In Home, Frank's confession ('I shot the Korean girl') comes on the last page. In Sula, Nel's complicity emerges only at the end. In Paradise, which woman is white is NEVER answered. In Love, L reveals her role last. This technique appears in ALL novels — it is Morrison's ethical commitment: the reader must be prepared before receiving the truth." },
  { id: "dna-hostile-opening", work1: "Beloved", work2: "Paradise", connectionType: "style", title: "The Opening That Refuses Welcome", description: "'124 was spiteful.' 'They shoot the white girl first.' 'Quiet as it's kept.' 'In that place, where they tore the nightshade.' Every Morrison novel opens by throwing the reader into the deep end without orientation. She said she wanted readers to feel 'grabbed.' This is deliberate — the world she describes didn't offer anyone an introduction. 6+ novels share this structural DNA." },
  { id: "dna-polyvocal", work1: "Beloved", work2: "God Help the Child", connectionType: "style", title: "Polyvocal Narration", description: "Beloved shifts between Sethe, Denver, Beloved, Paul D, Baby Suggs. God Help the Child gives each chapter to a different first-person narrator. Love has L narrating from death while living characters offer their versions. Paradise opens in intentional perspectival confusion. No single voice owns the truth. Morrison refuses the authority of a single perspective because slavery WAS a single perspective — the master's." },
  { id: "dna-supernatural", work1: "Beloved", work2: "Song of Solomon", connectionType: "style", title: "The Supernatural as Fact", description: "Morrison never apologizes for ghosts. Beloved's ghost is REAL. Solomon FLEW. Milkman LEAPS. L narrates from death. Convent women may survive their murder. Shadrack's National Suicide Day. Soaphead Church gives Pecola blue eyes. The water-lady pushes Son. Morrison said her family was 'intimate with the supernatural.' For her, it's not magical realism — it's just REALISM. The dead are here because we didn't let them go. 7+ novels." },
  { id: "dna-gaps", work1: "Beloved", work2: "Paradise", connectionType: "style", title: "The Unsaid / Narrative Gaps", description: "'This is not a story to pass on' — yet the novel passes it on. Which woman is white? Morrison REFUSES to say. What happens when Milkman leaps? Landing is not narrated. L hums rather than speaks. Son runs toward the horsemen — transcend? die? Morrison's gaps are not failures — they are ethics. Some things cannot be narrated without violating them. The Middle Passage itself is the ultimate gap — 'not a story to pass on.'" },

  // ═══════════════════════════════════════════════════════════════════
  // VII. DEEP THEMATIC CONNECTIONS — The Morrison Cosmology
  // ═══════════════════════════════════════════════════════════════════
  { id: "cosmo-middle-passage", work1: "Beloved", work2: "Song of Solomon", connectionType: "theme", title: "The Middle Passage as Rememory (Morrison's Dark Tower)", description: "This is Morrison's DARK TOWER — the center of her universe. Every novel connects back to this: the un-mourned, un-survived original wound that persists through rememory. Beloved's 'Sixty Million.' Solomon's reversed crossing. The Convent women's traced bodies reclaiming what was taken. 124's haunting. Bride's regressing body. The Bottom's founding joke. ALL of it is the Passage, still happening, still demanding to be witnessed." },
  { id: "cosmo-clearing", work1: "Beloved", work2: "Paradise", connectionType: "theme", title: "The Clearing Sermon (Morrison's Gan)", description: "If the Middle Passage is the Dark Tower, Baby Suggs's sermon is Morrison's Gan — the creative force. 'Love your flesh. They despise it. Love it.' This sermon echoes: in the Convent women tracing their bodies (Paradise), in the women of Lotus healing Cee in the sun (Home), in Pilate's life as embodied freedom (Song of Solomon). The Clearing is rebuilt in every novel. It is the answer to the Passage." },
  { id: "cosmo-self-possession", work1: "Beloved", work2: "God Help the Child", connectionType: "theme", title: "'You Your Best Thing' (The Possible Resolution)", description: "Paul D's line to Sethe is the possible endpoint of Morrison's entire project. Milkman learns to surrender to the air. Bride and Booker achieve mutual recognition. Frank says 'Here stands a man.' Nel finally mourns Sula. These moments are NEVER guaranteed, never easy, always partial. But they exist. Self-possession is the only answer to the Passage's theft of personhood. Every novel arrives here — or fails to." },
  { id: "cosmo-ownership", work1: "Beloved", work2: "Love", connectionType: "theme", title: "The Ownership Paradox (Morrison's Ka)", description: "'You can't own a human being' (Paul D). 'Beloved, she mine' (Sethe). 'Belong is a bad word' (Love). Morrison's ka — the force that drives her universe — is the unresolvable tension between love-as-possession and freedom-as-release. Every novel stages this paradox. Sethe's thick love, Cosey's authority, Ruby's purity laws, Sweetness's rejection, Solomon's flight — all are forms of the ownership crisis." },
  { id: "cosmo-scapegoat", work1: "Sula", work2: "Paradise", connectionType: "theme", title: "The Scapegoat Mechanism", description: "EVERY Morrison community produces a scapegoat. Sula is the Bottom's villain. Pecola absorbs Lorain's shame. Sethe is shunned for 18 years. The Convent women are 'witches.' The mechanism is identical across all novels: the community projects its fear/desire onto an outsider, then destroys or expels them. Morrison shows this is how communities maintain coherence — and how they destroy their best parts." },
  { id: "cosmo-body-text", work1: "Beloved", work2: "God Help the Child", connectionType: "theme", title: "The Body as Historical Document", description: "Sethe's back is a chokecherry tree others read. Sula's birthmark changes depending on the viewer. Pilate has no navel. Bride's body regresses. Frank's PTSD is an invisible wound. Paul D's 'tobacco tin.' In Morrison, the body is NEVER just a body — it is a site of inscription, projection, and historical record. This connects ALL ten novels. The body remembers what the mind won't face." },

  // ═══════════════════════════════════════════════════════════════════
  // VIII. ORIGINAL CONNECTIONS (expanded with deeper specificity)
  // ═══════════════════════════════════════════════════════════════════
  { id: "motif-flight", work1: "Song of Solomon", work2: "Beloved", connectionType: "motif", title: "Flight (The Reversal of the Passage)", description: "Flight is Morrison's fantasy of REVERSING the Middle Passage — going BACK. Solomon flew to Africa. Milkman leaps. Robert Smith jumps from Mercy Hospital. Sethe 'flew' across the Ohio. Paul D's feelings are 'a flock of wings.' Pecola flaps at the edges of town. But Morrison always asks: who did you leave behind when you flew? Solomon left Ryna and twenty-one children. Freedom always has a cost." },
  { id: "char-mothers", work1: "Beloved", work2: "Sula", connectionType: "character", title: "Mothers Who Harm to Protect", description: "Sethe kills Beloved — 'It was the right thing.' Eva burns Plum — 'I had room enough in my heart, but not in my womb.' Sweetness rejects Bride — 'She looked so black she scared me.' Ondine slaps Jadine to correct her path. Pauline prefers the white family she serves. Morrison's most devastating insight: the world MAKES mothers believe destruction is love. The mechanism is always the same — a world hostile to Black life turns maternal love into a weapon." },
  { id: "char-friendships", work1: "Sula", work2: "Love", connectionType: "character", title: "Female Friendships That Fracture", description: "Nel and Sula are 'two halves of the same person' — broken by Jude. Heed and Christine are childhood intimates — broken by Cosey. Denver and Beloved are sister-pair — broken by Sethe's consuming love. Claudia and Frieda against the world. In EVERY case, a man's authority splits the pair. Morrison said she returned to this because the love between girls is the purest social form — and the most vulnerable to patriarchal disruption." },
  { id: "echo-insular-community", work1: "Sula", work2: "Paradise", connectionType: "theme", title: "Insular Communities That Turn Inward", description: "The Bottom (Sula), Ruby (Paradise), the community around 124 (Beloved), Lorain (The Bluest Eye), Lotus (Home), Eloe (Tar Baby), the Cosey circle (Love) — Morrison's communities are NEVER simply supportive. They sustain life AND devour whoever doesn't fit. The Bottom needs Sula as villain. Ruby kills the Convent women. Lorain destroys Pecola through indifference. Like King's Derry (which feeds on its children), Morrison's towns have appetites." },
  { id: "echo-beauty", work1: "The Bluest Eye", work2: "God Help the Child", connectionType: "theme", title: "The Beauty-Standard Machine (45-Year Arc)", description: "Pecola destroyed by wanting blue eyes (1970). Hagar killed trying to make herself beautiful for Milkman (1977). Jadine's modeling career as cultural betrayal (1981). Bride's skin weaponized then reclaimed (2015). Morrison tracked the beauty-standard machine across 45 YEARS. The mechanism evolved but never changed: tell Black girls they are ugly until they believe it, then profit from their attempts to fix themselves." },
  { id: "tb-sos-roots", work1: "Tar Baby", work2: "Song of Solomon", connectionType: "theme", title: "Cultural Authenticity Wars", description: "Son carries Eloe inside him like Pilate carries her father's bones. Jadine has been educated out of her roots like early Milkman. The Son/Jadine split IS the Milkman/Guitar split — folk authenticity vs. cosmopolitan mobility. Morrison never picks a side. She shows both positions as necessary and both as incomplete. This is her version of King's 'ka-tet' conflict — people who need each other but cannot agree." },
  { id: "tb-paradise-isolation", work1: "Tar Baby", work2: "Paradise", connectionType: "theme", title: "The Utopia That Destroys", description: "Isle des Chevaliers (Tar Baby) and Ruby (Paradise) both imagine themselves apart from the corrupted world. Both are built on someone else's labor or suffering. Both destroy what they cannot assimilate — the island destroys its river and its indigenous ecology; Ruby destroys the Convent women. Morrison's thesis: purity is the most dangerous idea. Isolation always produces violence." },
  { id: "tb-beloved-service", work1: "Tar Baby", work2: "Beloved", connectionType: "theme", title: "Service and the Dignity Calculus", description: "Sydney and Ondine serve Valerian with dignity earned over decades — but Sydney projects self-hatred onto Son. Sethe serves the Bodwins in freedom's fragile compromise. Baby Suggs served Garners at Sweet Home. Morrison tracks how service post-slavery carries impossible weight: every act of labor for white people echoes the original forced labor. The dignity must be constantly reinvented." },
  { id: "tb-folklore", work1: "Tar Baby", work2: "Song of Solomon", connectionType: "motif", title: "Folklore as the Deep Structure", description: "The Br'er Rabbit/tar baby tale structures the novel — Son IS the rabbit, Jadine IS the tar. The Flying African myth structures Song of Solomon — Solomon IS the ancestor, Milkman IS the seeker. Both novels take a Black folk tale and make it the novel's actual architecture. Morrison said folklore carries truths history cannot speak. These aren't allusions — they are the DNA of the plot." },
  { id: "tb-nature", work1: "Tar Baby", work2: "Beloved", connectionType: "symbol", title: "Nature as Moral Agent", description: "In Tar Baby: the champion daisy trees mourn when the island's road is built. The river 'dies' when colonizers fold the earth. The swamp becomes 'Sein de Vieilles' — a witch's tit. In Beloved: the Clearing holds Baby Suggs's sermons. Trees frame Sethe's scar. In Morrison, nature is NEVER backdrop — it watches, judges, mourns, and sometimes acts. Like King's Turtle (Maturin), nature is a cosmic participant." },
  { id: "echo-bodies", work1: "Beloved", work2: "Home", connectionType: "theme", title: "The State's Claim on Black Flesh", description: "Schoolteacher measures Sethe's 'animal characteristics' (Beloved). Dr. Beau experiments on Cee's womb (Home). The Convent women's bodies are traced to be reclaimed (Paradise). Paul D has a bit in his mouth (Beloved). Morrison tracks the continuity from slavery's body-theft to Jim Crow's medical experimentation to contemporary body-policing. The state never stopped claiming Black bodies — it just changed the instruments." },
  { id: "echo-purity", work1: "Paradise", work2: "God Help the Child", connectionType: "theme", title: "The Purity Trap (The Disallowing)", description: "Ruby's 8-rock families enforce racial purity — they were themselves 'disallowed' by lighter-skinned Black communities. Sweetness enforces colorist purity — rejecting her own daughter for being too dark. Both are victims who reproduce the logic of their victimization. Morrison's most devastating insight: oppressed people can internalize the oppressor's logic perfectly. The Disallowing generates all subsequent violence." },
  { id: "echo-return", work1: "Home", work2: "Song of Solomon", connectionType: "theme", title: "The Journey South (Morrison's Quest Pattern)", description: "Frank returns to Lotus (Home). Milkman travels to Shalimar (Song of Solomon). Son carries Eloe (Tar Baby). Sethe fled FROM the South but the South followed her (Beloved). Every Morrison protagonist must reckon with the South — the place where the wound was made AND where healing lives. This is her Quest pattern, present in 6+ novels. The journey is always south, always back, always toward the origin." },
  { id: "style-nonlinear", work1: "Beloved", work2: "Sula", connectionType: "style", title: "Spiral Time (Morrison's Todash)", description: "Morrison's time is NEVER linear — it's emotional, psychological, historical. Beloved circles the infanticide. Sula's dated chapters move forward while emotion moves in spirals. Paradise interleaves present and backstory without markers. Love's dead narrator disrupts chronology. Home's PTSD fragments break the timeline. Like King's Todash, Morrison's past erupts when IT chooses, not when the narrative is 'ready.' Present in ALL novels." },
];


function formatDate(ts: number): string {
  return new Date(ts).toLocaleString();
}

function clip(value: string, max: number): string {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1)}...`;
}

const UNIVERSE_BOOKS: UniverseBook[] = [
  { id: "sula", title: "Sula", year: 1973, color: "#C9845A", description: "A novel of friendship, estrangement, and the social cost of female self-possession. Two girls, Nel and Sula, share a formative secret; their diverging paths test what freedom and conformity cost.", appearances: [
    { book: "tbe", scene: "Dick and Jane primer", text: "Both novels open with destabilizing frames—the primer's ironic breakdown and Sula's 'n-word joke' establishing the terms of Black space." },
    { book: "beloved", scene: "Female friendship", text: "Nel and Sula's bond echoes Sethe and Beloved's—intimate, suffocating, severed by violence." },
  ]},
  { id: "tbe", title: "The Bluest Eye", year: 1970, color: "#6A9FD4", description: "Morrison's first novel, tracing how racism and beauty standards destroy a child's sense of self. Pecola Breedlove wants blue eyes; the wanting proves fatal to her sanity.", appearances: [
    { book: "ghtc", scene: "Colorism's damage", text: "Pecola destroyed by white beauty standards; Bride navigates the same terrain fifty years later—colorism persists." },
    { book: "beloved", scene: "Child victims", text: "Pecola and Beloved are both children whose deaths/destruction serve as sacrificial weight for community sins." },
  ]},
  { id: "paradise", title: "Paradise", year: 1997, color: "#C97BAF", description: "A community's dream of purity becomes the logic by which it murders women it cannot control. Ruby's all-Black utopia founders on the same exclusions it fled.", appearances: [
    { book: "sula", scene: "Scapegoating outsiders", text: "The Bottom needs Sula as villain; Ruby needs the Convent women. Both communities cohere through exclusion." },
    { book: "tsosr", scene: "Language and violence", text: "Morrison's essays on how 'Othering' operates illuminate Paradise's central tragedy." },
  ]},
  { id: "beloved", title: "Beloved", year: 1987, color: "#D4A84B", description: "A ghost story, a slavery novel, and an inquiry into what love becomes under impossible pressure. Dedicated to 'Sixty Million and more'—those lost in the Middle Passage.", appearances: [
    { book: "sos", scene: "Ancestral return", text: "Beloved returns from death; Solomon returns through song. Both novels ask: how do the dead speak to the living?" },
    { book: "home", scene: "Healing community", text: "The thirty women who save Sethe parallel the women of Lotus who heal Cee—female community as redemptive force." },
  ]},
  { id: "sos", title: "Song of Solomon", year: 1977, color: "#7BC9A0", description: "Milkman's search for gold turns into a search for ancestral memory, naming, and flight. The Flying African myth becomes literal possibility.", appearances: [
    { book: "beloved", scene: "Escape and flight", text: "Sethe's escape is earthbound flight; Solomon's is transcendent. Both use flight as freedom's ultimate metaphor." },
    { book: "paradise", scene: "Black towns", text: "Ruby and Shalimar are both all-Black communities holding ancestral memory—one ossifies, one liberates." },
  ]},
  { id: "love", title: "Love", year: 2003, color: "#B07BC9", description: "A dead patriarch continues shaping the women around him long after his death. Bill Cosey is the absent center around whom all grievances orbit.", appearances: [
    { book: "sula", scene: "Female friendship broken", text: "Heed and Christine's childhood bond broken by a man parallels Nel and Sula's disruption by Jude." },
    { book: "beloved", scene: "Ghostly narration", text: "L narrates from death; Beloved arrives from death. Both novels treat the dead as active participants." },
  ]},
  { id: "home", title: "Home", year: 2012, color: "#C9C47B", description: "Frank Money returns from war to rescue his sister and relearn what healing looks like. The shortest of Morrison's novels, but no less devastating.", appearances: [
    { book: "sos", scene: "Journey south", text: "Milkman and Frank both travel south to recover what was lost—ancestors, self, home." },
    { book: "beloved", scene: "Medical violence", text: "Cee's medical experimentation echoes schoolteacher's 'research' on enslaved bodies—the state's claim on Black flesh." },
  ]},
  { id: "ghtc", title: "God Help the Child", year: 2015, color: "#7BB8C9", description: "A contemporary novel about colorism, childhood wounds, and the body's refusal to forget. Bride reinvents herself, but her body remembers what she denies.", appearances: [
    { book: "tbe", scene: "Maternal rejection", text: "Sweetness rejects Bride for her dark skin; Pauline's distance from Pecola stems from similar projections." },
    { book: "sula", scene: "Self-invention", text: "Bride makes herself up as Sula did—both pay the price for refusing assigned identities." },
  ]},
  { id: "tsosr", title: "The Source of Self-Regard", year: 2019, color: "#C97B7B", description: "Morrison's essays, speeches, and lectures on language, art, race, memory, and public life. Includes the Nobel Lecture and meditations spanning her career.", appearances: [
    { book: "beloved", scene: "On language", text: "The Nobel Lecture's theory of language—'oppressive language is violence'—illuminates Beloved's circling around the unspeakable." },
    { book: "paradise", scene: "On home", text: "Essays on foreignness and home clarify Paradise's interrogation of who belongs where." },
  ]},
  { id: "tb", title: "Tar Baby", year: 1981, color: "#8B4513", description: "A love story wrapped in folklore. Son and Jadine are the rabbit and the tar baby—two visions of Black identity that attract, entangle, and ultimately cannot reconcile. Set on a Caribbean island where nature itself rebels.", appearances: [
    { book: "sos", scene: "Cultural authenticity", text: "Milkman learns ancestral memory in Shalimar; Son carries it but cannot teach Jadine to want it." },
    { book: "ghtc", scene: "Beauty industry", text: "Jadine the model and Bride the beauty executive both navigate skin and success—but Jadine flees where Bride confronts." },
    { book: "beloved", scene: "Servitude and dignity", text: "Sydney and Ondine's complex loyalty echoes the impossible positions slavery created—service with dignity, devotion without ownership." },
    { book: "tbe", scene: "Beauty's violence", text: "Margaret was a beauty queen destroyed by her own image; Pecola is destroyed by an image she can never inhabit." },
    { book: "paradise", scene: "Utopia's exclusions", text: "Isle des Chevaliers and Ruby both imagine themselves apart from the world—both destroy what they cannot assimilate." },
  ]},
];

const UNIVERSE_LAWS: UniverseNode[] = [
  { id: "cost_of_freedom", label: "Freedom's Price", color: "#E8D5B0", description: "Freedom is never free — someone always pays for it, and it is almost always a woman, a child, or a community.", appearances: [
    { book: "sula", text: "Sula's self-ownership costs Nel her marriage, the Bottom its scapegoat, and Sula nearly every stable human bond." },
    { book: "tbe", text: "Pecola's shattered mind becomes the price Lorain pays for living inside a borrowed white beauty ideal." },
    { book: "beloved", text: "Sethe buys freedom for her children with her sanity, her reputation, and the return of a dead daughter." },
    { book: "paradise", text: "The Convent women claim freedom and are murdered for it; Ruby imagines itself innocent while others bear the cost." },
    { book: "sos", text: "Milkman's self-knowledge is subsidized by Pilate's whole life of care, sacrifice, and giving." },
    { book: "love", text: "The women around Bill Cosey lose decades of selfhood to the orbit of a powerful man's desire." },
    { book: "home", text: "Frank survives war, but survival costs him tenderness, presence, and ordinary intimacy." },
    { book: "ghtc", text: "Bride's freedom from her past requires a reckoning with the child she once helped sacrifice." },
    { book: "tsosr", text: "Morrison argues the imagination is the last free space — and therefore the first thing culture tries to police." },
    { book: "tb", text: "Son's freedom means rootlessness; Jadine's freedom costs her ancestral connection. Neither can have both." },
  ]},
  { id: "scapegoat", label: "The Scapegoat", color: "#D4A574", description: "Every Morrison community produces a scapegoat — an outsider onto whom the group projects fear, desire, and self-hatred.", appearances: [
    { book: "sula", text: "Sula becomes the Bottom's villain; while she lives, the town coheres around its rejection of her." },
    { book: "tbe", text: "\"All our waste which we dumped on her.\" Pecola absorbs the community's unowned shame." },
    { book: "beloved", text: "Sethe is cast out because the community cannot bear what slavery required of mothers." },
    { book: "paradise", text: "Ruby names the Convent women witches so it can call murder righteous." },
    { book: "sos", text: "Pilate, born without a navel, is expelled from every settled order and becomes magnificent in exile." },
    { book: "love", text: "Heed and Christine destroy one another rather than center Bill Cosey as the architect of the wound." },
    { book: "home", text: "The South itself becomes a scapegoat when national history is displaced onto a region." },
    { book: "ghtc", text: "Bride's blue-black skin receives the projections of those ashamed of their own color hierarchy." },
    { book: "tsosr", text: "Morrison names Othering as the engine of oppression and literature's job as refusing it." },
    { book: "tb", text: "Son is called 'swamp n-word' and 'wild man'—Sydney projects onto him everything he has spent a life refusing to be." },
  ]},
  { id: "mother_wound", label: "Mother Wound", color: "#C47A5A", description: "Motherlove in Morrison is never simple — always entangled with sacrifice, possession, violence, or abandonment.", appearances: [
    { book: "sula", text: "Eva burns Plum and insists that keeping children alive was her form of love." },
    { book: "tbe", text: "Pauline's devotion to the white family she serves leaves Pecola with a wound no speech can heal." },
    { book: "beloved", text: "Sethe's murder of Beloved is maternal love at its most protective and most devastating." },
    { book: "paradise", text: "Mavis flees after her twins die in the car, carrying guilt like a second skin." },
    { book: "sos", text: "Pilate mothers without possession, giving relentlessly and dying within the structure she helped sustain." },
    { book: "love", text: "Cosey damages every mother-child bond his authority touches." },
    { book: "home", text: "Cee's womb is destroyed by experimentation; the state becomes the anti-mother." },
    { book: "ghtc", text: "Sweetness rejects Bride at birth and that first refusal becomes the novel's longest afterlife." },
    { book: "tsosr", text: "In later essays Morrison returns to homelessness and foreignness as modern forms of mother-loss." },
    { book: "tb", text: "Ondine is aunt-mother to Jadine, giving her to European education—a gift that may also be a loss." },
  ]},
  { id: "past_erupts", label: "Past Won't Die", color: "#A09060", description: "The past is not behind you — it lives in the body, the house, the town, and the next generation.", appearances: [
    { book: "sula", text: "Nel needs twenty-five years to understand she has been mourning Sula, not Jude." },
    { book: "tbe", text: "Cholly's earlier humiliation resurfaces in the violence he commits against Pecola." },
    { book: "beloved", text: "\"124 was spiteful.\" Beloved is the past arriving in flesh and threatening to consume the present." },
    { book: "paradise", text: "Ruby's founding trauma becomes scripture used to justify present violence." },
    { book: "sos", text: "Milkman's movement south is also a movement backward into ancestral song." },
    { book: "love", text: "Bill Cosey's ghostly authority remains active after death through memory, property, and grievance." },
    { book: "home", text: "Korea follows Frank home in hallucination, shame, and broken tenderness." },
    { book: "ghtc", text: "Bride's false testimony remains alive in the body until confession returns it to language." },
    { book: "tsosr", text: "Morrison argues that American literature is haunted by Black presence even when it tries to erase it." },
    { book: "tb", text: "Margaret's secret past with Michael haunts L'Arbe de la Croix; the island's destroyed river mourns what colonizers took." },
  ]},
  { id: "body_as_text", label: "Body as Text", color: "#8B7FA0", description: "The body is never neutral in Morrison — it is a site of inscription, projection, history, and resistance.", appearances: [
    { book: "sula", text: "Sula's birthmark becomes a screen onto which the community projects its fears and desires." },
    { book: "tbe", text: "Pecola's blackness is read publicly as ugliness until she internalizes the verdict." },
    { book: "beloved", text: "Sethe's chokecherry tree scar becomes a readable archive others interpret for her." },
    { book: "paradise", text: "The Convent women tracing their bodies on the cellar floor reclaims flesh from trauma." },
    { book: "sos", text: "Pilate's missing navel places her outside social order and outside its rules of legibility." },
    { book: "love", text: "The childhood bodies of Christine and Heed carry Cosey's violation long after the event." },
    { book: "home", text: "Cee's body becomes medical property before the women of Lotus teach her to repossess it." },
    { book: "ghtc", text: "Bride's body regresses because trauma insists on embodiment, not abstraction." },
    { book: "tsosr", text: "Morrison's essays insist that the Black body in American literature has too often been foil rather than subject." },
    { book: "tb", text: "Jadine lies naked on a sealskin coat, her model's body a site of capital; Son's body carries tar, swamp, and folk memory." },
  ]},
  { id: "community_kills", label: "Community Cuts", color: "#5B8C6A", description: "Community in Morrison gives life and takes it — it sustains the individual and devours the one who doesn't fit.", appearances: [
    { book: "sula", text: "The Bottom needs Sula as villain; after she dies, the town loses moral coherence." },
    { book: "tbe", text: "Lorain enforces white beauty standards on its own most vulnerable children." },
    { book: "beloved", text: "The community shuns Sethe for years, then saves her from Beloved in a final collective act." },
    { book: "paradise", text: "Ruby becomes its own oppressor by killing the women it cannot control." },
    { book: "sos", text: "The Seven Days mirror the white violence they avenge and show how community can harden into ritualized harm." },
    { book: "love", text: "A town built around Cosey becomes an architecture of injury for every woman in his orbit." },
    { book: "home", text: "Lotus feels like a grave to Frank, yet its women ultimately heal Cee." },
    { book: "ghtc", text: "Bride's beauty world is as disciplining and violent as any Morrison town." },
    { book: "tsosr", text: "Morrison's nonfiction keeps returning to language itself as a community that can either make room or deny existence." },
    { book: "tb", text: "The Street household is a micro-community where everyone serves, resents, and depends on one another—class and race interlocking." },
  ]},
  { id: "deferred_confession", label: "Deferred Confession", color: "#9A7B6C", description: "Morrison's narratives circle around a central secret or trauma, approaching it obliquely until the reader is ready to receive it.", appearances: [
    { book: "sula", text: "Nel's complicity in Chicken Little's death emerges only in the final pages, reframing everything." },
    { book: "tbe", text: "The full horror of Cholly's violation is withheld until his own backstory earns—not forgiveness—understanding." },
    { book: "beloved", text: "The infanticide is approached, retreated from, approached again—the reader must be prepared." },
    { book: "paradise", text: "Which woman is white? The novel refuses to answer, making readers confront their own assumptions." },
    { book: "sos", text: "Milkman's ancestor's name and story emerge only through song, riddle, and travel." },
    { book: "love", text: "L reveals herself as narrator and agent only in the final movement." },
    { book: "home", text: "Frank's true confession—that he killed the Korean girl—comes last, undoing his self-image." },
    { book: "ghtc", text: "Bride's false testimony and its consequences unfold gradually across the narrative." },
    { book: "tsosr", text: "Morrison discusses how American literature has always deferred its confession about slavery and race." },
    { book: "tb", text: "Margaret's abuse of Michael is the novel's deferred revelation—withheld until Christmas dinner explodes all civility." },
  ]},
  { id: "language_limits", label: "Language's Limits", color: "#6A8B9A", description: "Morrison pushes language to its limits while showing what language cannot hold—some truths exceed speech.", appearances: [
    { book: "sula", text: "Sula's final words are cut off—'It didn't even hurt. Wait'll I tell Nel.'—death silences her." },
    { book: "tbe", text: "Claudia narrates a story she doesn't fully understand; the child's voice carries adult freight." },
    { book: "beloved", text: "'This is not a story to pass on'—repeated three times, yet the novel passes it on." },
    { book: "paradise", text: "The novel's opening withholds racial identification—language can refuse as well as name." },
    { book: "sos", text: "Pilate's song carries meaning she doesn't know; language transmits what it cannot explain." },
    { book: "love", text: "L hums rather than speaks—some communication happens below words." },
    { book: "home", text: "Frank's italicized sections break the narrative frame—confession requires a different voice." },
    { book: "ghtc", text: "Bride's body speaks when language fails—regression as wordless testimony." },
    { book: "tsosr", text: "'Oppressive language does more than represent violence; it is violence.'—Nobel Lecture." },
    { book: "tb", text: "Son has 'nothing to say' with prepared stories; Jadine's European languages cannot reach him. They speak past each other." },
  ]},
  { id: "nonlinear_time", label: "Spiral Time", color: "#7A6B8C", description: "Time in Morrison is never linear—the past erupts into the present, and narratives spiral rather than proceed.", appearances: [
    { book: "sula", text: "The novel's dated sections move forward while the emotional timeline moves in circles." },
    { book: "tbe", text: "The Dick-and-Jane primer intrudes from the past, framing present devastation." },
    { book: "beloved", text: "'Rememory' means the past exists in space, not just in time—you can walk into someone else's memory." },
    { book: "paradise", text: "The narrative moves between 1976 and multiple character backstories without clear markers." },
    { book: "sos", text: "Milkman's journey south is also a journey backward through ancestral time." },
    { book: "love", text: "The novel spirals around Cosey's death, approaching it from multiple angles and times." },
    { book: "home", text: "Frank's Korean memories interrupt his present journey without warning." },
    { book: "ghtc", text: "Multiple first-person sections layer different temporal perspectives on the same events." },
    { book: "tsosr", text: "Morrison argues that American literature must reckon with Black presence retroactively—the past needs rewriting." },
    { book: "tb", text: "The narrative shifts between present action and backstory—Sydney's Baltimore, Margaret's beauty pageant, Son's Eloe." },
  ]},
  { id: "supernatural_real", label: "Supernatural Real", color: "#5A7B90", description: "Morrison treats the supernatural as matter-of-fact—ghosts, flight, conjure are real forces in her world.", appearances: [
    { book: "sula", text: "Shadrack survives war and invents National Suicide Day—madness becomes ritual becomes community." },
    { book: "tbe", text: "Soaphead Church actually gives Pecola blue eyes through poisoned dog and prayer." },
    { book: "beloved", text: "Beloved walks out of the water fully dressed—the ghost is material, hungry, growing." },
    { book: "paradise", text: "The Convent women may or may not survive their murder—the ending refuses to clarify." },
    { book: "sos", text: "Solomon flew back to Africa; Milkman leaps into the air at the end—flight is literal possibility." },
    { book: "love", text: "L narrates from death; her ghostly frame structures the living story." },
    { book: "home", text: "Cee's healing involves traditional medicine that works where modern medicine wounded." },
    { book: "ghtc", text: "Bride's physical regression has no medical explanation—the body knows what the mind won't face." },
    { book: "tsosr", text: "Morrison defends imaginative freedom as essential—the supernatural is the imagination's birthright." },
    { book: "tb", text: "The 'water-lady' who pushes Son toward the island, the swamp spirits, the blind horsemen—nature has agency and memory." },
  ]},
  { id: "ownership_paradox", label: "Ownership Paradox", color: "#8B6A5C", description: "Morrison explores how you cannot own a human being—but also how love, freedom, and selfhood require forms of possession.", appearances: [
    { book: "sula", text: "Nel thinks she owns Jude; Sula's refusal to own anyone costs her all stable bonds." },
    { book: "tbe", text: "Pecola is owned by everyone's projections; she owns nothing, not even her own image." },
    { book: "beloved", text: "'You can't own a human being'—yet Sethe's 'thick love' claims Beloved absolutely." },
    { book: "paradise", text: "Ruby's founders fled being disowned; they build a town on owning membership criteria." },
    { book: "sos", text: "Macon Dead owns property but has lost his soul; Pilate owns nothing but carries everything." },
    { book: "tb", text: "Valerian owns the island, the house, even his servants' futures—but Son owns nothing and is therefore free, and therefore lost." },
    { book: "love", text: "'Belong' is a 'bad word'—yet belonging is what everyone in the novel seeks." },
    { book: "home", text: "Frank tries to own his sister's rescue; she must own her own healing." },
    { book: "ghtc", text: "Bride 'owns' her own beauty, then loses physical markers when identity is threatened." },
    { book: "tsosr", text: "Morrison argues that slave narratives center the question: what does it mean to own yourself?" },
  ]},
];

const UNIVERSE_EASTER_EGGS: UniverseNode[] = [
  { id: "fire", label: "Fire", color: "#E8905A", description: "Purification, sacrificial love, war, and destruction recur wherever Morrison tests the limits of care.", appearances: [
    { book: "sula", scene: "Eva burns Plum", text: "Eva's fire is tenderness transformed into fatal mercy." },
    { book: "sula", scene: "Hannah burns", text: "Hannah's dress catches and Sula watches with cold fascination." },
    { book: "beloved", scene: "The shed", text: "Sethe's act is often narrated through heat, urgency, and a love that burns past language." },
    { book: "paradise", scene: "The dawn assault", text: "The assault arrives with righteous intensity, as though violence could purify a town." },
    { book: "sos", scene: "Guitar's rage", text: "Retaliatory justice in Song of Solomon glows with the heat of moral corrosion." },
    { book: "home", scene: "Korea", text: "Frank's war memories remain internally on fire long after he returns home." },
    { book: "tsosr", scene: "Burn This Book", text: "In essays on censorship, Morrison treats fire as imagination's enemy and test." },
  ]},
  { id: "water", label: "Water", color: "#5A90C9", description: "Water in Morrison erases, baptizes, returns the dead, and marks thresholds that can never fully close.", appearances: [
    { book: "sula", scene: "Chicken Little", text: "Water closes over Chicken Little with terrifying speed and indifference." },
    { book: "sula", scene: "The tunnel", text: "Flooding becomes community judgment and catastrophic release at once." },
    { book: "beloved", scene: "Beloved's arrival", text: "Beloved seems to rise out of water like the drowned history the novel refuses to bury." },
    { book: "beloved", scene: "The Ohio crossing", text: "Sethe's passage over the river marks a brutal threshold between slavery and a compromised freedom." },
    { book: "paradise", scene: "Piedade's shore", text: "The ocean at the end of Paradise imagines rest, song, and a world beyond Ruby's violence." },
    { book: "home", scene: "Cee's healing", text: "Water and washing join sunlight and communal labor in the work of restoration." },
    { book: "tb", scene: "The water-lady", text: "Son is pushed toward the island by a personified sea; the Caribbean becomes agent, not backdrop." },
    { book: "tb", scene: "Sein de Vieilles", text: "The swamp where the river died and became a 'witch's tit'—colonization destroys even water." },
  ]},
  { id: "birds", label: "Birds & Flight", color: "#A0C990", description: "Flight is never only freedom in Morrison — it is escape, delusion, abandonment, transcendence, and risk.", appearances: [
    { book: "sula", scene: "Robins", text: "The plague of robins that arrives with Sula makes the town feel cosmically unsettled." },
    { book: "tbe", scene: "Pecola's final image", text: "Wing imagery turns flight into a broken form of psychic protection." },
    { book: "beloved", scene: "Paul D", text: "Release from the tobacco-tin heart feels like a flock of internal wings opening." },
    { book: "paradise", scene: "The ending", text: "The Convent women seem to exceed the town's terms of life and death." },
    { book: "sos", scene: "Solomon's leap", text: "\"Solomon done fly\" becomes the ancestral grammar of impossible escape." },
    { book: "sos", scene: "Milkman's surrender", text: "\"If you surrendered to the air, you could ride it\" turns flight into ethical risk." },
  ]},
  { id: "eyes", label: "Eyes & The Gaze", color: "#9AB0D4", description: "Who sees, who is seen, and who controls the gaze determines whose humanity can be recognized.", appearances: [
    { book: "sula", scene: "The birthmark", text: "Sula's face is read differently by each viewer, making sight an act of projection." },
    { book: "tbe", scene: "Blue eyes", text: "Pecola wants not only blue eyes, but the world that would come with them." },
    { book: "tbe", scene: "Claudia's resistance", text: "Claudia tries to see beauty outside the white doll's frame." },
    { book: "beloved", scene: "Beloved's eyes", text: "Beloved's gaze often seems to know more than any living character can bear." },
    { book: "paradise", scene: "The opening line", text: "Morrison refuses to let the reader identify the white girl and withholds mastery through sight." },
    { book: "tsosr", scene: "The white gaze", text: "Morrison's essays repeatedly name writing beyond the white gaze as an artistic necessity." },
    { book: "tb", scene: "The sealskin coat", text: "Jadine is the one who is looked at—model, object—her beauty both power and trap." },
    { book: "tb", scene: "Valerian's gray gaze", text: "Valerian's 'gray eyes drifted over faces like a four o'clock shadow'—the owner's gaze." },
  ]},
  { id: "outcast_woman", label: "The Outcast Woman", color: "#C990B0", description: "Again and again Morrison centers women whom family or community expel, misread, or fear.", appearances: [
    { book: "sula", scene: "Sula Peace", text: "Sula becomes witch, villain, and freedom figure all at once." },
    { book: "tbe", scene: "Pecola Breedlove", text: "Pecola is exiled from ordinary personhood by a beauty code she never authored." },
    { book: "beloved", scene: "Sethe", text: "Sethe lives at the edge of community life until the community returns in force." },
    { book: "paradise", scene: "The Convent women", text: "Women called dangerous become the novel's alternative moral center." },
    { book: "sos", scene: "Pilate Dead", text: "Pilate's exclusion becomes the source of her freedom and imaginative abundance." },
    { book: "ghtc", scene: "Bride", text: "Bride's color makes her an outsider from birth even inside her own family." },
    { book: "tb", scene: "Jadine", text: "Jadine belongs nowhere fully—too European for Son, too Black for the Streets, too modern for Ondine's hopes." },
  ]},
  { id: "names", label: "Names & Naming", color: "#D4C080", description: "Names in Morrison are assigned, lost, distorted, purchased, inherited, and reclaimed — naming is always power.", appearances: [
    { book: "sula", scene: "The Deweys", text: "Three boys are collapsed into one name, showing care and erasure intertwined." },
    { book: "tbe", scene: "Breedlove", text: "The family name becomes a bitter irony: they inherit a word they cannot inhabit." },
    { book: "beloved", scene: "The headstone", text: "Sethe buys the word 'Beloved' with her own body because language has a price." },
    { book: "beloved", scene: "Sixty Million", text: "The dedication names the unnamed dead of the Middle Passage." },
    { book: "sos", scene: "The Dead family", text: "A bureaucratic error hardens into generational identity." },
    { book: "paradise", scene: "Ruby", text: "The town is named after a dead woman, building collective memory on a woman's name." },
    { book: "home", scene: "Frank Money", text: "Frank's name turns value and exchange into a bitter national joke." },
    { book: "ghtc", scene: "Bride / Lula Ann", text: "Bride renames herself to seize the self the world denied Lula Ann." },
    { book: "tb", scene: "Son / William Green", text: "Son refuses to give his name—naming would make him legible to power. 'That makes us even.'" },
    { book: "tb", scene: "Valerian Street", text: "Named for a flower, the Candy King lives in a greenhouse—nomenclature as gentle satire." },
  ]},
  { id: "color", label: "Color & Colorism", color: "#2A5599", description: "Color in Morrison is never merely descriptive—it carries moral weight, social hierarchy, and the violence of beauty standards.", appearances: [
    { book: "tbe", scene: "Blue eyes", text: "Pecola's longing for blue eyes is the internalized verdict of a world that cannot see her." },
    { book: "tbe", scene: "The Breedloves' ugliness", text: "The family wears ugliness 'although it did not belong to them'—imposed perception becomes self-belief." },
    { book: "beloved", scene: "Baby Suggs and color", text: "Dying, Baby Suggs asks for 'a little lavender in, if you got any. Pink, if you don't'—color as last pleasure." },
    { book: "beloved", scene: "The red heart", text: "Paul D's 'red heart' suggests the buried capacity for feeling beneath protective numbness." },
    { book: "paradise", scene: "8-rock", text: "Ruby's founders pride themselves on skin 'blue-black' enough to absorb all light—colorism inverted but not abolished." },
    { book: "ghtc", scene: "Bride's blue-black skin", text: "Sweetness cannot love her daughter's 'Sudanese black' skin; Bride rebrands darkness as beauty." },
    { book: "sula", scene: "Sula's birthmark", text: "Different viewers see rose, snake, tadpole—the mark absorbs projection." },
    { book: "tb", scene: "Tar", text: "The tar baby is black, 'disturbing, threatening yet inviting'—tar as seduction, trap, and African mask." },
    { book: "tb", scene: "Margaret's beauty", text: "Margaret's 'boy-blue' eyes and red hair make her a 'Principal Beauty'—whiteness as capital." },
  ]},
  { id: "houses", label: "Houses & Dwelling", color: "#8B6D4A", description: "Houses in Morrison are never neutral shelter—they are characters with personalities, haunted by history, markers of class and belonging.", appearances: [
    { book: "beloved", scene: "124 Bluestone Road", text: "'124 was spiteful. Full of a baby's venom.' The house opens the novel as subject, not setting." },
    { book: "sula", scene: "Eva's house", text: "Built piecemeal with rooms that connect illogically—architecture mirrors the family's improvisations." },
    { book: "sula", scene: "The Bottom", text: "A 'n-word joke'—the hilltop called 'bottom' because from God's view it's the bottom of heaven." },
    { book: "paradise", scene: "The Convent", text: "An embezzler's mansion turned convent turned refuge—space holds contradictory histories." },
    { book: "paradise", scene: "Ruby's Oven", text: "The Oven is the town's sacred center, its disputed words the site of generational conflict." },
    { book: "tbe", scene: "The storefront", text: "The Breedloves' storefront home embodies social exclusion made architectural." },
    { book: "home", scene: "Lotus, Georgia", text: "Home is the place Frank ran from and must return to—geography as psychological fact." },
    { book: "ghtc", scene: "Bride's apartment", text: "Sleek, modern, designed—a self invented through space that cannot hold when identity cracks." },
    { book: "tb", scene: "L'Arbe de la Croix", text: "The Caribbean mansion built by Haitian labor—doors plumb, windows that don't close, colonial beauty atop displaced earth." },
    { book: "tb", scene: "Son's Eloe", text: "Son's Florida hometown is the folk counterweight to the island's wealth—where Jadine cannot breathe." },
  ]},
  { id: "music", label: "Music & Song", color: "#9A6B8C", description: "Music carries what cannot be spoken—history, grief, resistance, and collective memory transmitted through sound.", appearances: [
    { book: "sos", scene: "The Sugarman song", text: "Children sing the Flying African myth without knowing they carry ancestral history." },
    { book: "beloved", scene: "The women singing", text: "Thirty women come singing to exorcise Beloved—collective song defeats the ghost." },
    { book: "beloved", scene: "Paul D and the chain gang", text: "The men sing their chain together—'they sang it out and beat it up'—music as survival." },
    { book: "sula", scene: "Ajax's mother's songs", text: "Conjure woman whose songs have power—music as magic." },
    { book: "love", scene: "L's humming", text: "L hums throughout—her music frames and comments on the story without words." },
    { book: "paradise", scene: "Piedade singing", text: "The novel ends with a woman singing on a shore—music as paradise beyond violence." },
    { book: "tsosr", scene: "On language", text: "Morrison calls language 'the arc of heaven'—speech approaches music at its best." },
  ]},
  { id: "milk", label: "Milk & Nurturing", color: "#E8D4B8", description: "Milk symbolizes maternal care, theft of nurturing, and the body's capacity to give life—always contested, never simple.", appearances: [
    { book: "beloved", scene: "Stolen milk", text: "'And they took my milk!'—Sethe's obsession with reaching her nursing baby drives her escape." },
    { book: "beloved", scene: "Schoolteacher's nephews", text: "The theft of her milk while pregnant is the violation Sethe names above all others." },
    { book: "sos", scene: "Milkman's name", text: "Ruth nurses her son too long, seeking connection her husband denies—the name becomes his identity." },
    { book: "tbe", scene: "Pauline's distance", text: "Pecola receives no nurturing warmth—maternal milk withheld emotionally." },
    { book: "ghtc", scene: "Sweetness and bottle-feeding", text: "'Nursing her was like having a pickaninny sucking my teat'—maternal rejection begins at the breast." },
    { book: "sula", scene: "Eva's children", text: "Eva feeds her children with nothing, then vanishes to return with one leg and money—nurturing extracted from the body." },
  ]},
  { id: "silence", label: "Silence & Speech", color: "#7A8B9A", description: "What cannot be said, what refuses to be spoken, what language cannot hold—Morrison maps the borders of the speakable.", appearances: [
    { book: "beloved", scene: "The unspeakable", text: "The Middle Passage is 'not a story to pass on'—yet the novel passes it on by indirection." },
    { book: "beloved", scene: "Sethe's silence", text: "Sethe never explains her act in language the community can accept—some truths exceed words." },
    { book: "sula", scene: "Sula's deathbed", text: "Sula dies with words unfinished—'It didn't even hurt. Wait'll I tell Nel.'" },
    { book: "tbe", scene: "Pecola's silence", text: "By the end, Pecola speaks only to her imagined self—speech becomes solipsism." },
    { book: "paradise", scene: "The opening", text: "Morrison withholds which woman is white—silence on race forces readers to examine their assumptions." },
    { book: "love", scene: "L's hum", text: "L hums rather than speaks—sometimes meaning emerges below language." },
    { book: "tsosr", scene: "On oppressive language", text: "'Oppressive language does more than represent violence; it is violence.'—silence can be resistance." },
    { book: "tb", scene: "The tar baby's silence", text: "In folklore, the tar baby's silence—not speaking to Br'er Rabbit—is what enrages and entraps him." },
    { book: "tb", scene: "Son's refusal to explain", text: "Son chooses not to prepare stories—silence is freedom from legibility." },
  ]},
  { id: "folklore", label: "Folklore & Myth", color: "#6B5B4B", description: "Morrison rewrites folk tales and mythologies—Br'er Rabbit, Flying Africans, conjure women—making oral tradition literary without losing its roots.", appearances: [
    { book: "tb", scene: "The tar baby tale", text: "Morrison transforms the Br'er Rabbit tale into a love story between attraction and entrapment." },
    { book: "sos", scene: "The Flying African", text: "Solomon's flight is taken literally—myth becomes ancestral fact." },
    { book: "beloved", scene: "Conjure", text: "Baby Suggs's 'Clearing' sermons draw from folk religion; Beloved herself might be returned dead or hungry ghost." },
    { book: "sula", scene: "Shadrack's ritual", text: "National Suicide Day invents folk ritual from trauma—individual madness becomes collective calendar." },
    { book: "paradise", scene: "The Disallowing", text: "Ruby's founding myth has the structure of folklore—sacred origin, shame overcome, promised land reached." },
    { book: "tsosr", scene: "On narrative", text: "Morrison traces how stories move through communities, gathering meaning with each retelling." },
  ]},
];

const UNIVERSE_CENTER: UniverseDetailItem = {
  id: "center",
  label: "What does it cost to be free?",
  color: "#c9b898",
  description: "Morrison returns to this question across novels, essays, speeches, and lectures: freedom is never abstract, and no one reaches it without history, body, community, and sacrifice entering the account.",
  appearances: [],
};

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function UniverseDetailPanel({
  item,
  type,
  contributions,
  onAddContribution: _onAddContribution,
  onRemoveContribution: _onRemoveContribution,
  onClose,
  bookMap,
}: {
  item: UniverseDetailItem;
  type: "book" | "law" | "egg" | "center";
  contributions: UniverseContribution[];
  onAddContribution: (entry: { itemId: string; text: string; author: string }) => void;
  onRemoveContribution: (id: string) => void;
  onClose: () => void;
  bookMap: Record<string, UniverseBook>;
}) {
  const [expandedAnalysis, setExpandedAnalysis] = useCanvasState("tm_universe_detail_expanded_analysis", false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(max-width: 768px)");
    const onChange = () => setIsMobile(media.matches);
    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const splitSentences = (value: string) =>
    value
      .split(/(?<=[.!?])\s+/)
      .map((sentence) => sentence.trim())
      .filter(Boolean);

  const analysisSentences = splitSentences(item.description || "");
  const clippedAnalysis = analysisSentences.slice(0, 4).join(" ");
  const shouldTruncateAnalysis = analysisSentences.length > 4;

  const pullSource = item.appearances[0];
  const pullQuote = pullSource?.text || item.description;
  const pullBook = pullSource ? bookMap[pullSource.book] : null;
  const pullAttribution = pullSource
    ? `— ${pullBook?.title || pullSource.book}${pullSource.scene ? `, ${pullSource.scene}` : ""}`
    : "— Morrison Universe";

  const uniqueConnections = Array.from(new Set(item.appearances.map((appearance) => appearance.book))).map((bookId) => {
    const firstAppearance = item.appearances.find((appearance) => appearance.book === bookId);
    return {
      bookId,
      title: bookMap[bookId]?.title || bookId,
      relation: firstAppearance?.scene ? `Shares scene thread: ${firstAppearance.scene}` : "Shares thematic resonance",
    };
  });

  const typeLabel =
    type === "law" ? "UNIVERSE LAW" : type === "egg" ? "SYMBOL" : type === "book" ? "NOVEL" : "CENTER QUESTION";
  const sourceLabel =
    type === "book" ? `${item.title} ${item.year}` : pullBook?.title || (item.label ? item.label.toUpperCase() : "MORRISON UNIVERSE");
  const subtitle = pullSource?.scene
    ? `${pullSource.scene}`
    : type === "book"
      ? "Primary node in the Morrison constellation"
      : "Intertextual thread in the Morrison universe";
  const itemContributions = contributions.filter((entry) => entry.itemId === item.id);
  void _onAddContribution;
  void _onRemoveContribution;

  return (
    <div onClick={onClose} className="tm-detail-overlay">
      <div
        onClick={(event) => event.stopPropagation()}
        className={`tm-detail-panel${isMobile ? " tm-detail-panel-mobile" : ""}`}
        style={
          {
            "--box-bg": "#0F0C10",
            "--box-border": "rgba(201, 168, 76, 0.25)",
            "--box-shadow": "0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(201,168,76,0.15)",
            "--header-bg": "transparent",
            "--quote-bg": "rgba(139, 58, 82, 0.12)",
            "--quote-border-l": "#C9A84C",
            "--tag-bg": "rgba(201, 168, 76, 0.1)",
            "--tag-border": "rgba(201, 168, 76, 0.3)",
            "--tag-text": "#C9A84C",
            "--divider": "rgba(245, 237, 214, 0.08)",
            "--ivory": "#f5edd6",
            "--muted": "#b5aa9b",
          } as CSSProperties
        }
      >
        {isMobile && <div className="tm-detail-mobile-handle" />}
        <button onClick={onClose} className="tm-detail-close" aria-label="Close detail panel">×</button>

        <section className="tm-detail-zone tm-detail-zone-header tm-zone-animate tm-zone-1">
          <div className="tm-detail-kicker-row">
            <span className="tm-detail-category-pill">{typeLabel}</span>
            <span className="tm-detail-dot">·</span>
            <span className="tm-detail-source">{sourceLabel}</span>
          </div>
          <h2 className="tm-detail-title">{type === "book" ? `${item.title} (${item.year})` : item.label}</h2>
          <p className="tm-detail-subtitle">{subtitle}</p>
        </section>

        <section className="tm-detail-zone tm-zone-animate tm-zone-2">
          <div className="tm-detail-quote-block">
            <p className="tm-detail-pull-quote">{pullQuote}</p>
            <p className="tm-detail-quote-attribution">{pullAttribution}</p>
          </div>
        </section>

        <section className="tm-detail-zone tm-zone-animate tm-zone-3">
          <div className="tm-detail-section-label">CLOSE READING</div>
          <div className="tm-detail-analysis-scroll">
            <p className="tm-detail-analysis-text">
              {expandedAnalysis || !shouldTruncateAnalysis ? item.description : clippedAnalysis}
            </p>
            {shouldTruncateAnalysis && !expandedAnalysis && (
              <button className="tm-detail-readmore" onClick={() => setExpandedAnalysis(true)}>Read more →</button>
            )}
          </div>
        </section>

        <section className="tm-detail-zone tm-zone-animate tm-zone-4">
          <div className="tm-detail-section-label">CONNECTED NODES</div>
          <div className="tm-detail-connections">
            {uniqueConnections.length === 0 && <span className="tm-detail-empty">No linked nodes yet.</span>}
            {uniqueConnections.map((connection) => (
              <span key={connection.bookId} className="tm-detail-connection-pill" title={connection.relation}>
                {connection.title}
              </span>
            ))}
          </div>
        </section>

        <section className="tm-detail-zone tm-zone-animate tm-zone-4">
          <div className="tm-detail-section-label">NODE ARCHIVE</div>
          <div className="tm-detail-archive-list">
            {item.appearances.slice(0, 6).map((appearance, index) => {
              const book = bookMap[appearance.book];
              return (
                <div key={`${appearance.book}-${index}`} className="tm-detail-archive-item">
                  <span className="tm-detail-archive-source">{book?.title || appearance.book}</span>
                  {appearance.scene && <span className="tm-detail-archive-ref">{appearance.scene}</span>}
                </div>
              );
            })}
          </div>
        </section>

        {itemContributions.length > 0 && (
          <section className="tm-detail-zone tm-zone-animate tm-zone-4">
            <div className="tm-detail-section-label">READER NOTES</div>
            <div className="tm-detail-contributions">
              {itemContributions.slice(0, 3).map((entry) => (
                <div key={entry.id} className="tm-detail-contribution">
                  <p>{entry.text}</p>
                  <small>— {entry.author}</small>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

const UNIVERSE_ANIMATION_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;0,700;1,300;1,400&family=Cormorant+SC:wght@400;600&family=IBM+Plex+Mono:wght@400&family=Jost:wght@300;400;500&display=swap');
  :root {
    --text-xs: 0.66rem;
    --text-sm: 0.78rem;
    --text-base: 0.92rem;
    --text-lg: 1.05rem;
    --text-xl: 1.32rem;
    --text-2xl: 1.7rem;
    --text-3xl: 2.1rem;
  }
  .tm-detail-overlay {
    position: fixed;
    inset: 0;
    z-index: 50;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(5,4,3,0.86);
    padding: 24px;
  }
  .tm-detail-panel {
    width: 460px;
    max-width: calc(100vw - 32px);
    max-height: 84vh;
    overflow: hidden auto;
    background: var(--box-bg);
    border: 1px solid var(--box-border);
    box-shadow: var(--box-shadow);
    border-radius: 4px;
    padding: 24px 28px;
    position: relative;
    animation: tm-detail-enter 320ms cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  .tm-zone-animate {
    opacity: 0;
    animation: tm-detail-zone-fade 280ms ease both;
    animation-delay: calc(80ms + (var(--zone-order, 1) * 60ms));
  }
  .tm-zone-1 { --zone-order: 1; }
  .tm-zone-2 { --zone-order: 2; }
  .tm-zone-3 { --zone-order: 3; }
  .tm-zone-4 { --zone-order: 4; }
  .tm-detail-zone {
    padding: 16px 0;
    border-top: 1px solid var(--divider);
  }
  .tm-detail-zone-header {
    padding-top: 0;
    border-top: none;
  }
  .tm-detail-kicker-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .tm-detail-category-pill {
    font-family: "Cormorant SC", serif;
    font-size: var(--text-xs);
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--tag-text);
    border: 1px solid var(--tag-border);
    background: var(--tag-bg);
    border-radius: 2px;
    padding: 3px 10px;
  }
  .tm-detail-dot {
    color: var(--tag-text);
    font-family: "Cormorant SC", serif;
    opacity: 0.75;
  }
  .tm-detail-source {
    font-family: "Cormorant SC", serif;
    font-size: var(--text-sm);
    letter-spacing: 0.12em;
    color: var(--tag-text);
    text-transform: uppercase;
  }
  .tm-detail-title {
    margin: 8px 0 0;
    font-family: "Cormorant Garamond", serif;
    font-size: var(--text-2xl);
    font-weight: 700;
    letter-spacing: -0.02em;
    color: var(--ivory);
    line-height: 1.08;
  }
  .tm-detail-subtitle {
    margin: 4px 0 0;
    font-family: "Jost", sans-serif;
    font-size: var(--text-sm);
    font-weight: 300;
    line-height: 1.45;
    color: rgba(181, 170, 155, 0.85);
    font-style: italic;
  }
  .tm-detail-quote-block {
    border-left: 3px solid var(--quote-border-l);
    background: var(--quote-bg);
    padding: 12px 16px 12px 18px;
  }
  .tm-detail-pull-quote {
    margin: 0;
    font-family: "Cormorant Garamond", serif;
    font-style: italic;
    font-size: var(--text-3xl);
    font-weight: 300;
    line-height: 1.1;
    color: rgba(245, 237, 214, 0.9);
  }
  .tm-detail-quote-attribution {
    margin: 8px 0 0;
    font-family: "Jost", sans-serif;
    font-size: var(--text-xs);
    font-weight: 300;
    letter-spacing: 0.08em;
    color: rgba(181, 170, 155, 0.82);
  }
  .tm-detail-section-label {
    font-family: "Cormorant SC", serif;
    font-size: var(--text-xs);
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: rgba(201, 168, 76, 0.6);
    margin-bottom: 10px;
  }
  .tm-detail-analysis-scroll {
    max-height: 42vh;
    overflow-y: auto;
    padding-right: 6px;
  }
  .tm-detail-analysis-scroll::-webkit-scrollbar {
    width: 3px;
  }
  .tm-detail-analysis-scroll::-webkit-scrollbar-track {
    background: transparent;
  }
  .tm-detail-analysis-scroll::-webkit-scrollbar-thumb {
    background: rgba(201, 168, 76, 0.3);
  }
  .tm-detail-analysis-scroll::-webkit-scrollbar-thumb:hover {
    background: rgba(201, 168, 76, 0.6);
  }
  .tm-detail-analysis-text {
    margin: 0;
    font-family: "Jost", sans-serif;
    font-size: var(--text-base);
    font-weight: 300;
    line-height: 1.62;
    color: rgba(245, 237, 214, 0.8);
  }
  .tm-detail-readmore {
    margin-top: 8px;
    border: none;
    background: transparent;
    padding: 0;
    font-family: "Jost", sans-serif;
    font-size: var(--text-sm);
    color: var(--tag-text);
    cursor: pointer;
  }
  .tm-detail-connections {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .tm-detail-connection-pill {
    font-family: "Jost", sans-serif;
    font-size: var(--text-sm);
    font-weight: 400;
    color: var(--tag-text);
    background: var(--tag-bg);
    border: 1px solid var(--tag-border);
    border-radius: 2px;
    padding: 4px 12px;
    transition: background 160ms ease;
    cursor: default;
  }
  .tm-detail-connection-pill:hover {
    background: rgba(201, 168, 76, 0.2);
  }
  .tm-detail-empty {
    font-family: "Jost", sans-serif;
    font-size: var(--text-sm);
    color: rgba(181, 170, 155, 0.7);
  }
  .tm-detail-archive-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .tm-detail-archive-item {
    display: flex;
    justify-content: space-between;
    gap: 8px;
  }
  .tm-detail-archive-source {
    font-family: "Cormorant SC", serif;
    font-size: var(--text-sm);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--tag-text);
  }
  .tm-detail-archive-ref {
    font-family: "IBM Plex Mono", monospace;
    font-size: var(--text-xs);
    color: rgba(181, 170, 155, 0.72);
  }
  .tm-detail-contributions {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .tm-detail-contribution {
    border-left: 1px solid var(--tag-border);
    padding-left: 10px;
  }
  .tm-detail-contribution p {
    margin: 0;
    font-family: "Jost", sans-serif;
    font-size: var(--text-sm);
    color: rgba(245, 237, 214, 0.8);
    line-height: 1.6;
  }
  .tm-detail-contribution small {
    font-family: "Jost", sans-serif;
    font-size: var(--text-xs);
    color: rgba(181, 170, 155, 0.68);
  }
  .tm-detail-close {
    position: absolute;
    top: 24px;
    right: 24px;
    border: none;
    background: transparent;
    color: rgba(181, 170, 155, 0.8);
    font-family: "Jost", sans-serif;
    font-size: var(--text-lg);
    font-weight: 300;
    cursor: pointer;
    line-height: 1;
    padding: 0;
  }
  .tm-detail-close:hover {
    color: var(--ivory);
  }
  .tm-detail-mobile-handle {
    width: 52px;
    height: 4px;
    border-radius: 999px;
    background: rgba(245, 237, 214, 0.22);
    margin: -10px auto 14px;
  }
  @media (max-width: 768px) {
    .tm-detail-overlay {
      align-items: flex-end;
      padding: 0;
      background: rgba(5,4,3,0.76);
    }
    .tm-detail-panel,
    .tm-detail-panel-mobile {
      width: 100vw;
      max-width: 100vw;
      max-height: 85vh;
      border-radius: 12px 12px 0 0;
      padding: 18px 14px 16px;
      animation-name: tm-detail-sheet-enter;
    }
    .tm-detail-close {
      top: 20px;
      right: 16px;
    }
    .tm-detail-pull-quote {
      font-size: 1.7rem;
    }
  }
  @keyframes tm-detail-enter {
    from { opacity: 0; transform: translateY(12px) scale(0.97); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
  @keyframes tm-detail-sheet-enter {
    from { opacity: 0; transform: translateY(32px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes tm-detail-zone-fade {
    from { opacity: 0; transform: translateY(5px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes tm-pulse { 0%, 100% { opacity: 0.45; transform: scale(1); } 50% { opacity: 0.75; transform: scale(1.08); } }
  @keyframes tm-glow { 0%, 100% { filter: drop-shadow(0 0 4px currentColor); } 50% { filter: drop-shadow(0 0 12px currentColor); } }
  @keyframes tm-orbit { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  @keyframes tm-orbit-rev { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
  @keyframes tm-flow { from { stroke-dashoffset: 40; } to { stroke-dashoffset: 0; } }
  @keyframes tm-flow-rev { from { stroke-dashoffset: 0; } to { stroke-dashoffset: 40; } }
  @keyframes tm-drift { 0%, 100% { transform: translateY(0px) translateX(0px); opacity: 0.18; } 25% { transform: translateY(-12px) translateX(6px); opacity: 0.28; } 75% { transform: translateY(8px) translateX(-8px); opacity: 0.22; } }
  @keyframes tm-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
  @keyframes tm-bird { 0% { transform: translateX(-100px) translateY(20px); opacity: 0; } 10% { opacity: 0.35; } 90% { opacity: 0.35; } 100% { transform: translateX(calc(100vw + 100px)) translateY(-30px); opacity: 0; } }
  @keyframes tm-shimmer { 0%, 100% { opacity: 0.12; } 50% { opacity: 0.28; } }
  @keyframes tm-breathe { 0%, 100% { r: 52px; opacity: 0.6; } 50% { r: 56px; opacity: 0.85; } }
  @keyframes tm-particle { 0% { transform: translateY(0) scale(1); opacity: 0.4; } 50% { opacity: 0.7; } 100% { transform: translateY(-120px) scale(0.3); opacity: 0; } }
  @keyframes tm-fog { 0%, 100% { transform: translateX(0) scaleX(1); opacity: 0.08; } 50% { transform: translateX(30px) scaleX(1.1); opacity: 0.14; } }
  .tm-anim-pulse { animation: tm-pulse 4s ease-in-out infinite; }
  .tm-anim-glow { animation: tm-glow 3s ease-in-out infinite; }
  .tm-anim-orbit { transform-origin: center; animation: tm-orbit 120s linear infinite; }
  .tm-anim-orbit-rev { transform-origin: center; animation: tm-orbit-rev 160s linear infinite; }
  .tm-anim-flow { animation: tm-flow 2s linear infinite; }
  .tm-anim-drift { animation: tm-drift 18s ease-in-out infinite; }
  .tm-anim-float { animation: tm-float 6s ease-in-out infinite; }
  .tm-anim-bird { animation: tm-bird 28s linear infinite; }
  .tm-anim-shimmer { animation: tm-shimmer 8s ease-in-out infinite; }
  .tm-anim-breathe { animation: tm-breathe 5s ease-in-out infinite; }
  .tm-anim-particle { animation: tm-particle 8s ease-out infinite; }
  .tm-anim-fog { animation: tm-fog 22s ease-in-out infinite; }
  .tm-node-hover { transition: all 0.3s ease; }
  .tm-node-hover:hover { filter: brightness(1.2) drop-shadow(0 0 8px currentColor); }
  .tm-connection-active { stroke-dasharray: 8 4 !important; animation: tm-flow 1.5s linear infinite; }
  @media (prefers-reduced-motion: reduce) {
    .tm-anim-pulse, .tm-anim-glow, .tm-anim-orbit, .tm-anim-orbit-rev,
    .tm-anim-flow, .tm-anim-drift, .tm-anim-float, .tm-anim-bird,
    .tm-anim-shimmer, .tm-anim-breathe, .tm-anim-particle, .tm-anim-fog,
    .tm-connection-active { animation: none !important; }
  }
`;

function UniverseMap({
  contributions,
  onAddContribution,
  onRemoveContribution,
}: {
  contributions: UniverseContribution[];
  onAddContribution: (entry: { itemId: string; text: string; author: string }) => void;
  onRemoveContribution: (id: string) => void;
}) {
  const [selectedId, setSelectedId] = useCanvasState<string | null>("tm_universe_selected_id", null);
  const [selectedType, setSelectedType] = useCanvasState<"book" | "law" | "egg" | "center" | null>("tm_universe_selected_type", null);
  const [hoveredId, setHoveredId] = useCanvasState<string | null>("tm_universe_hovered_id", null);
  const [hoveredType, setHoveredType] = useCanvasState<"book" | "law" | "egg" | "center" | null>("tm_universe_hovered_type", null);
  const [viewLayout, setViewLayout] = useCanvasState<"quilt" | "river" | "tree">("tm_universe_view_layout", "quilt");
  const [eggMode, setEggMode] = useCanvasState("tm_universe_egg_mode", false);
  const [bgConcept, setBgConcept] = useCanvasState("tm_universe_bg_concept", "roots-river");
  const [bgOpacity, setBgOpacity] = useCanvasState("tm_universe_bg_opacity", "0.9");
  const [bgVeil, setBgVeil] = useCanvasState("tm_universe_bg_veil", "0.2");
  const [animationsEnabled, setAnimationsEnabled] = useCanvasState("tm_universe_animations", true);
  const [animSpeed, setAnimSpeed] = useCanvasState("tm_universe_anim_speed", "1");

  const bgOptions = {
    "roots-river": "/backgrounds/morrison-concept-1-roots-river.svg",
    "quilt-archive": "/backgrounds/morrison-concept-2-quilt-archive.svg",
    "orbital-memory": "/backgrounds/morrison-concept-3-orbital-memory.svg",
  } as const;
  const currentBg = bgOptions[bgConcept as keyof typeof bgOptions] || bgOptions["roots-river"];
  const currentBgOpacity = Number.isFinite(Number(bgOpacity)) ? Math.max(0.25, Math.min(1, Number(bgOpacity))) : 0.9;
  const currentBgVeil = Number.isFinite(Number(bgVeil)) ? Math.max(0, Math.min(0.45, Number(bgVeil))) : 0.2;
  const speedMultiplier = Number.isFinite(Number(animSpeed)) ? Math.max(0.25, Math.min(2, Number(animSpeed))) : 1;

  const particles = animationsEnabled ? Array.from({ length: 12 }, (_, i) => ({
    id: i,
    x: 15 + (i * 7) % 85,
    y: 70 + (i * 13) % 25,
    delay: i * 0.7,
    duration: 6 + (i % 4) * 2,
    size: 2 + (i % 3),
  })) : [];

  const ghosts = animationsEnabled ? [
    { id: 1, x: 12, y: 35, size: 80, delay: 0 },
    { id: 2, x: 82, y: 42, size: 100, delay: 4 },
    { id: 3, x: 8, y: 68, size: 60, delay: 8 },
  ] : [];

  const birds = animationsEnabled ? [
    { id: 1, y: 15, delay: 0, duration: 26 },
    { id: 2, y: 22, delay: 12, duration: 30 },
    { id: 3, y: 8, delay: 24, duration: 24 },
  ] : [];

  const w = typeof window !== "undefined" ? Math.max(1180, Math.floor(window.innerWidth * 0.92)) : 1180;
  const h = typeof window !== "undefined" ? Math.max(860, Math.floor(window.innerHeight * 0.86)) : 860;
  const dims = { w, h };
  const cx = dims.w / 2;
  const cy = dims.h / 2;
  const outerR = 330;
  const middleR = 215;
  const innerR = 110;
  const centerR = 52;
  const bookNodeRadius = 34;
  const eggNodeRadius = 28;
  const lawNodeRadius = 23;

  const bookMap = Object.fromEntries(UNIVERSE_BOOKS.map((book) => [book.id, book])) as Record<string, UniverseBook>;
  // Quilt-style layout: group nodes into rectangular blocks (patches)
  function computeQuiltBlockPositions(items: { id: string }[], baseX: number, baseY: number, cols = 3, spacing = 96) {
    const positions: Array<any> = [];
    const rows = Math.ceil(items.length / cols);
    for (let i = 0; i < items.length; i++) {
      const row = Math.floor(i / cols);
      const col = i % cols;
      const offsetX = (col - (cols - 1) / 2) * spacing;
      const offsetY = (row - (rows - 1) / 2) * spacing;
      positions.push({ ...items[i], x: baseX + offsetX, y: baseY + offsetY });
    }
    return positions;
  }

  const bookBlockCenter = { x: cx - 260, y: cy - 120 };
  const eggBlockCenter = { x: cx + 140, y: cy - 120 };
  const lawBlockCenter = { x: cx - 60, y: cy + 160 };

  const bookCols = Math.max(3, Math.ceil(Math.sqrt(UNIVERSE_BOOKS.length)));
  const eggCols = Math.max(3, Math.ceil(Math.sqrt(UNIVERSE_EASTER_EGGS.length)));
  const lawCols = Math.max(3, Math.ceil(Math.sqrt(UNIVERSE_LAWS.length)));

  const bookPositions = computeQuiltBlockPositions(UNIVERSE_BOOKS, bookBlockCenter.x, bookBlockCenter.y, bookCols, 110);
  const eggPositions = computeQuiltBlockPositions(UNIVERSE_EASTER_EGGS, eggBlockCenter.x, eggBlockCenter.y, eggCols, 90);
  const lawPositions = computeQuiltBlockPositions(UNIVERSE_LAWS, lawBlockCenter.x, lawBlockCenter.y, lawCols, 72);

  const quiltRotation = (id: string) => {
    const total = Array.from(id).reduce((sum, char) => sum + char.charCodeAt(0), 0);
    return ((total % 7) - 3) * 1.2;
  };

  const quiltPatternFor = (id: string, kind: "book" | "egg" | "law") => {
    if (kind === "egg") {
      if (id.includes("water")) return "tm-pattern-water";
      if (id.includes("fire")) return "tm-pattern-fire";
      if (id.includes("birds")) return "tm-pattern-flight";
      if (id.includes("milk")) return "tm-pattern-weave";
      return "tm-pattern-symbol";
    }
    if (kind === "law") {
      if (id.includes("past") || id.includes("nonlinear")) return "tm-pattern-memory";
      if (id.includes("body") || id.includes("ownership")) return "tm-pattern-fragment";
      if (id.includes("mother") || id.includes("community")) return "tm-pattern-weave";
      if (id.includes("trauma") || id.includes("confession")) return "tm-pattern-trauma";
      return "tm-pattern-history";
    }
    return "tm-pattern-book";
  };

  const quiltConnectionPath = (x1: number, y1: number, x2: number, y2: number, offset = 18) => {
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const bendX = mx + (y2 - y1) / 10;
    const bendY = my - offset;
    return `M ${x1} ${y1} Q ${bendX} ${bendY} ${x2} ${y2}`;
  };

  const litBooks =
    hoveredType === "egg"
      ? UNIVERSE_EASTER_EGGS.find((egg) => egg.id === hoveredId)?.appearances.map((appearance) => appearance.book) || []
      : hoveredType === "law"
        ? UNIVERSE_LAWS.find((law) => law.id === hoveredId)?.appearances.map((appearance) => appearance.book) || []
        : hoveredType === "book" && hoveredId
          ? [hoveredId]
          : [];

  const litEggs = hoveredType === "book" && hoveredId
    ? UNIVERSE_EASTER_EGGS.filter((egg) => egg.appearances.some((appearance) => appearance.book === hoveredId)).map((egg) => egg.id)
    : [];

  const litLaws = hoveredType === "book" && hoveredId
    ? UNIVERSE_LAWS.filter((law) => law.appearances.some((appearance) => appearance.book === hoveredId)).map((law) => law.id)
    : [];

  const selectedItem: UniverseDetailItem | null =
    selectedType === "book" && selectedId
      ? bookMap[selectedId]
      : selectedType === "egg" && selectedId
        ? UNIVERSE_EASTER_EGGS.find((egg) => egg.id === selectedId) || null
        : selectedType === "law" && selectedId
          ? UNIVERSE_LAWS.find((law) => law.id === selectedId) || null
          : selectedType === "center"
            ? UNIVERSE_CENTER
            : null;

  const totalContributions = contributions.length;

  const hoverLabels = (() => {
    const labels: Array<{ x: number; y: number; text: string; color: string; bookId: string }> = [];
    if (hoveredType === "egg" && hoveredId) {
      const egg = UNIVERSE_EASTER_EGGS.find((entry) => entry.id === hoveredId);
      const eggPosition = eggPositions.find((entry) => entry.id === hoveredId);
      egg?.appearances.forEach((appearance) => {
        const book = bookPositions.find((entry) => entry.id === appearance.book);
        if (book && eggPosition) {
          labels.push({ x: (eggPosition.x + book.x) / 2, y: (eggPosition.y + book.y) / 2, text: appearance.scene || book.title, color: egg.color, bookId: appearance.book });
        }
      });
    }
    if (hoveredType === "book" && hoveredId) {
      const book = bookPositions.find((entry) => entry.id === hoveredId);
      litEggs.forEach((eggId) => {
        const egg = UNIVERSE_EASTER_EGGS.find((entry) => entry.id === eggId);
        const eggPosition = eggPositions.find((entry) => entry.id === eggId);
        const appearance = egg?.appearances.find((entry) => entry.book === hoveredId);
        if (book && egg && eggPosition && appearance) {
          labels.push({ x: (eggPosition.x + book.x) / 2, y: (eggPosition.y + book.y) / 2, text: appearance.scene || egg.label, color: egg.color, bookId: hoveredId });
        }
      });
    }
    return labels.map((label, index) => ({ ...label, fx: label.x, fy: label.y + (index % 2 === 0 ? 0 : 42) }));
  })();

  // ═══════════════════════════════════════════════════════════════════════════
  // RIVER VIEW — novels on banks, symbols in the water, themes in the riverbed
  // ═══════════════════════════════════════════════════════════════════════════
  const riverBooks = [...UNIVERSE_BOOKS].sort((a, b) => a.year - b.year);
  const riverMinYear = riverBooks[0]?.year || 1970;
  const riverMaxYear = riverBooks[riverBooks.length - 1]?.year || 2019;
  const riverYearSpan = riverMaxYear - riverMinYear || 1;
  const riverPadTop = 100;
  const riverPadBottom = 120;
  const riverFlowHeight = dims.h - riverPadTop - riverPadBottom;

  const riverBookPositions = riverBooks.map((book, i) => {
    const yFrac = (book.year - riverMinYear) / riverYearSpan;
    const y = riverPadTop + yFrac * riverFlowHeight;
    const side = i % 2 === 0 ? "left" : "right";
    const x = side === "left" ? cx - 180 : cx + 180;
    return { ...book, x, y, side };
  });

  const riverSymbolPositions = UNIVERSE_EASTER_EGGS.map((egg, i) => {
    const primaryBooks = egg.appearances.map((a) => riverBookPositions.find((b) => b.id === a.book)).filter(Boolean);
    const avgY = primaryBooks.length > 0 ? primaryBooks.reduce((sum, b) => sum + (b?.y || cy), 0) / primaryBooks.length : cy;
    const xOffset = ((i % 5) - 2) * 32;
    return { ...egg, x: cx + xOffset, y: avgY };
  });

  const riverThemePositions = UNIVERSE_LAWS.map((law, i) => ({
    ...law,
    x: cx + ((i % 3) - 1) * 160,
    y: dims.h - 50,
  }));

  const riverPath = (() => {
    const pts: Array<{ x: number; y: number }> = [];
    const segments = 12;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const y = riverPadTop - 40 + t * (riverFlowHeight + 80);
      const xWobble = Math.sin(t * Math.PI * 2.5) * 45;
      pts.push({ x: cx + xWobble, y });
    }
    let d = `M ${pts[0].x - 60} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      const cpX = (p0.x + p1.x) / 2;
      d += ` Q ${p0.x} ${(p0.y + p1.y) / 2} ${cpX} ${p1.y}`;
    }
    return d;
  })();

  // ═══════════════════════════════════════════════════════════════════════════
  // TREE VIEW — organic tree with roots (themes), trunk, branches (novels), leaves (symbols)
  // ═══════════════════════════════════════════════════════════════════════════
  const treeBase = { x: cx, y: dims.h - 80 };
  const treeTrunkTop = { x: cx, y: dims.h * 0.38 };
  const treeBooksSorted = [...UNIVERSE_BOOKS].sort((a, b) => a.year - b.year);

  const treeBranchPositions = treeBooksSorted.map((book, i) => {
    const total = treeBooksSorted.length;
    const vertFrac = 0.15 + (i / (total - 1)) * 0.7;
    const y = dims.h - 80 - vertFrac * (dims.h * 0.65);
    const sideMultiplier = i % 2 === 0 ? -1 : 1;
    const spreadFrac = 0.3 + (i / total) * 0.5;
    const x = cx + sideMultiplier * spreadFrac * (dims.w * 0.28);
    return { ...book, x, y, side: sideMultiplier };
  });

  const treeLeafPositions = UNIVERSE_EASTER_EGGS.flatMap((egg, ei) => {
    const linkedBranches = egg.appearances
      .map((a) => treeBranchPositions.find((b) => b.id === a.book))
      .filter(Boolean);
    if (linkedBranches.length === 0) return [];
    const primary = linkedBranches[0];
    const leafOffset = ((ei % 4) - 1.5) * 20;
    return [{
      ...egg,
      x: (primary?.x || cx) + leafOffset,
      y: (primary?.y || cy) - 30 - (ei % 3) * 18,
      branchId: primary?.id,
    }];
  });

  const treeRootPositions = UNIVERSE_LAWS.map((law, i) => ({
    ...law,
    x: cx + ((i % 5) - 2) * 90,
    y: dims.h - 30 + (i % 2) * 25,
  }));

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        minHeight: dims.h,
        height: "100%",
        backgroundColor: "#f5f2ea",
        borderRadius: 18,
        overflow: "hidden",
        ["--tm-speed" as string]: speedMultiplier,
      }}
    >
      <style>{UNIVERSE_ANIMATION_STYLES}</style>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url(${currentBg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          opacity: currentBgOpacity,
          zIndex: 0,
          pointerEvents: "none",
        }}
      />
      <div style={{ position: "absolute", inset: 0, background: `rgba(255, 251, 245, ${currentBgVeil})`, zIndex: 0, pointerEvents: "none" }} />

      {animationsEnabled && (
        <>
          {ghosts.map((ghost) => (
            <div
              key={`ghost-${ghost.id}`}
              className="tm-anim-drift"
              style={{
                position: "absolute",
                left: `${ghost.x}%`,
                top: `${ghost.y}%`,
                width: ghost.size,
                height: ghost.size * 1.8,
                background: "radial-gradient(ellipse at center, rgba(215, 196, 170, 0.15) 0%, transparent 70%)",
                borderRadius: "50%",
                filter: "blur(12px)",
                animationDelay: `${ghost.delay}s`,
                animationDuration: `${18 / speedMultiplier}s`,
                zIndex: 1,
                pointerEvents: "none",
              }}
            />
          ))}

          {birds.map((bird) => (
            <svg
              key={`bird-${bird.id}`}
              className="tm-anim-bird"
              style={{
                position: "absolute",
                top: `${bird.y}%`,
                left: 0,
                width: 40,
                height: 20,
                zIndex: 1,
                pointerEvents: "none",
                animationDelay: `${bird.delay}s`,
                animationDuration: `${bird.duration / speedMultiplier}s`,
              }}
              viewBox="0 0 40 20"
            >
              <path d="M0 10 Q10 2 20 10 Q30 2 40 10" stroke="#d4bda1" strokeWidth="2" fill="none" strokeOpacity="0.4" />
            </svg>
          ))}

          <div
            className="tm-anim-fog"
            style={{
              position: "absolute",
              bottom: "5%",
              left: "-10%",
              width: "120%",
              height: 120,
              background: "linear-gradient(to top, rgba(180, 160, 140, 0.08), transparent)",
              filter: "blur(20px)",
              animationDuration: `${22 / speedMultiplier}s`,
              zIndex: 1,
              pointerEvents: "none",
            }}
          />
        </>
      )}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", zIndex: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 300, color: "#ede6dc", letterSpacing: 0.5 }}>Toni Morrison</div>
            <div style={{ fontSize: 10, color: "#6d6256", letterSpacing: 2, textTransform: "uppercase", marginTop: 2 }}>The Universe — 10 Works</div>
          </div>
          <div style={{ display: "flex", gap: 2, background: "#0e0a08cc", borderRadius: 999, padding: 3, border: "1px solid #252018" }}>
            {(["quilt", "river", "tree"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewLayout(mode)}
                style={{
                  background: viewLayout === mode ? "#c9b89830" : "transparent",
                  border: "none",
                  borderRadius: 999,
                  color: viewLayout === mode ? "#ede6dc" : "#6d6256",
                  padding: "6px 14px",
                  fontSize: 11,
                  fontWeight: viewLayout === mode ? 600 : 400,
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  textTransform: "capitalize",
                }}
              >
                {mode === "quilt" ? "Quilt" : mode === "river" ? "River" : "Tree"}
              </button>
            ))}
          </div>
        </div>
        <Row gap={8} wrap align="center">
          <select
            value={bgConcept}
            onChange={(event) => setBgConcept(event.target.value)}
            style={{
              background: "#0e0a0888",
              border: "1px solid #252018",
              borderRadius: 999,
              color: "#bca78f",
              padding: "6px 10px",
              fontSize: 11,
            }}
          >
            <option value="roots-river">Background: Roots + River</option>
            <option value="quilt-archive">Background: Quilt + Archive</option>
            <option value="orbital-memory">Background: Orbital Memory</option>
          </select>
          <label style={{ display: "flex", alignItems: "center", gap: 6, background: "#0e0a0888", border: "1px solid #252018", borderRadius: 999, color: "#8a7e70", padding: "4px 10px", fontSize: 11 }}>
            Opacity
            <input
              type="range"
              min="0.25"
              max="1"
              step="0.01"
              value={currentBgOpacity}
              onChange={(event) => setBgOpacity(event.target.value)}
              style={{ width: 72 }}
            />
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 6, background: "#0e0a0888", border: "1px solid #252018", borderRadius: 999, color: "#8a7e70", padding: "4px 10px", fontSize: 11 }}>
            Veil
            <input
              type="range"
              min="0"
              max="0.45"
              step="0.01"
              value={currentBgVeil}
              onChange={(event) => setBgVeil(event.target.value)}
              style={{ width: 72 }}
            />
          </label>
          <button
            onClick={() => setAnimationsEnabled(!animationsEnabled)}
            style={{
              background: animationsEnabled ? "#6A9FD418" : "#0e0a0880",
              border: `1px solid ${animationsEnabled ? "#6A9FD460" : "#252018"}`,
              borderRadius: 999,
              color: animationsEnabled ? "#6A9FD4" : "#8a7e70",
              padding: "6px 14px",
              fontSize: 11,
              cursor: "pointer",
            }}
          >
            {animationsEnabled ? "Animations On" : "Animations Off"}
          </button>
          {animationsEnabled && (
            <label style={{ display: "flex", alignItems: "center", gap: 6, background: "#0e0a0888", border: "1px solid #252018", borderRadius: 999, color: "#8a7e70", padding: "4px 10px", fontSize: 11 }}>
              Speed
              <input
                type="range"
                min="0.25"
                max="2"
                step="0.05"
                value={speedMultiplier}
                onChange={(event) => setAnimSpeed(event.target.value)}
                style={{ width: 60 }}
              />
            </label>
          )}
          <button
            onClick={() => setEggMode(!eggMode)}
            style={{
              background: eggMode ? "#C9845A18" : "#0e0a0880",
              border: `1px solid ${eggMode ? "#C9845A60" : "#252018"}`,
              borderRadius: 999,
              color: eggMode ? "#C9845A" : "#8a7e70",
              padding: "6px 14px",
              fontSize: 11,
              cursor: "pointer",
            }}
          >
            {eggMode ? "Easter Egg Mode On" : "Easter Egg Mode"}
          </button>
          {totalContributions > 0 && (
            <div style={{ background: "#0e0a0880", border: "1px solid #252018", borderRadius: 999, color: "#8a7e70", padding: "6px 12px", fontSize: 11 }}>
              {totalContributions} contribution{totalContributions !== 1 ? "s" : ""}
            </div>
          )}
        </Row>
      </div>

      <div style={{ position: "absolute", bottom: 18, left: 20, zIndex: 10, display: "flex", gap: 14, flexWrap: "wrap" }}>
        {[
          { shape: "patch", color: "#C9845A", label: "Novel patches" },
          { shape: "patch", color: "#E8905A", label: "Symbol patches" },
          { shape: "patch", color: "#E8D5B0", label: "Theme patches" },
        ].map(({ shape, color, label }) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <svg width={11} height={11}>
              {shape === "patch" && <rect x={1} y={1} width={9} height={9} fill="none" stroke={color} strokeWidth={1.5} rx={1.5} />}
            </svg>
            <span style={{ fontSize: 9, color: "#6d6256" }}>{label}</span>
          </div>
        ))}
      </div>

      <div style={{ position: "absolute", bottom: 18, right: 20, zIndex: 10, textAlign: "right" }}>
        <span style={{ fontSize: 10, color: "#5e5348" }}>Click any node. Hover to trace connections.</span>
        {animationsEnabled && (
          <div style={{ fontSize: 9, color: "#4a4238", marginTop: 2 }}>
            Animations active · {speedMultiplier.toFixed(2)}x speed
          </div>
        )}
      </div>

      <svg width="100%" height="100%" viewBox={`0 0 ${dims.w} ${dims.h}`} style={{ display: "block", position: "relative", zIndex: 2 }}>
        <defs>
          <filter id="tm-glow-filter" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <pattern id="tm-pattern-book" width="18" height="18" patternUnits="userSpaceOnUse">
            <rect width="18" height="18" fill="#1a1410" />
            <path d="M0 9 H18 M9 0 V18" stroke="rgba(201,132,90,0.24)" strokeWidth="1" />
          </pattern>
          <pattern id="tm-pattern-symbol" width="16" height="16" patternUnits="userSpaceOnUse">
            <rect width="16" height="16" fill="#17120e" />
            <circle cx="4" cy="4" r="1.2" fill="rgba(232,144,90,0.28)" />
            <circle cx="12" cy="12" r="1.2" fill="rgba(232,144,90,0.2)" />
          </pattern>
          <pattern id="tm-pattern-history" width="20" height="20" patternUnits="userSpaceOnUse">
            <rect width="20" height="20" fill="#16110d" />
            <path d="M0 4 H20 M0 10 H20 M0 16 H20" stroke="rgba(232,213,176,0.18)" strokeWidth="1" />
          </pattern>
          <pattern id="tm-pattern-memory" width="24" height="24" patternUnits="userSpaceOnUse">
            <rect width="24" height="24" fill="#17120e" />
            <path d="M0 12 C4 7, 8 17, 12 12 S20 7, 24 12" stroke="rgba(160,144,96,0.26)" strokeWidth="1.2" fill="none" />
            <path d="M0 18 C5 14, 8 22, 12 18 S20 14, 24 18" stroke="rgba(160,144,96,0.16)" strokeWidth="1" fill="none" />
          </pattern>
          <pattern id="tm-pattern-fragment" width="22" height="22" patternUnits="userSpaceOnUse">
            <rect width="22" height="22" fill="#17120f" />
            <path d="M0 0 L9 9 M13 0 L22 9 M0 13 L9 22 M13 13 L22 22" stroke="rgba(139,127,160,0.25)" strokeWidth="1" />
          </pattern>
          <pattern id="tm-pattern-weave" width="18" height="18" patternUnits="userSpaceOnUse">
            <rect width="18" height="18" fill="#16120e" />
            <path d="M0 5 H18 M0 13 H18" stroke="rgba(91,140,106,0.22)" strokeWidth="2" />
            <path d="M5 0 V18 M13 0 V18" stroke="rgba(91,140,106,0.18)" strokeWidth="2" />
          </pattern>
          <pattern id="tm-pattern-trauma" width="22" height="22" patternUnits="userSpaceOnUse">
            <rect width="22" height="22" fill="#17110e" />
            <path d="M2 10 L8 10 M10 10 L12 10 M14 10 L20 10" stroke="rgba(196,122,90,0.28)" strokeWidth="1.4" strokeDasharray="4 2" />
            <path d="M11 2 V20" stroke="rgba(196,122,90,0.12)" strokeWidth="1" />
          </pattern>
          <pattern id="tm-pattern-water" width="24" height="24" patternUnits="userSpaceOnUse">
            <rect width="24" height="24" fill="#131116" />
            <path d="M0 8 Q6 3 12 8 T24 8 M0 16 Q6 11 12 16 T24 16" stroke="rgba(90,144,201,0.28)" strokeWidth="1.2" fill="none" />
          </pattern>
          <pattern id="tm-pattern-fire" width="20" height="20" patternUnits="userSpaceOnUse">
            <rect width="20" height="20" fill="#1a120e" />
            <path d="M5 16 C3 12,7 10,6 6 C9 8,12 5,12 2 C15 6,17 8,15 12 C14 14,11 17,8 17 Z" fill="rgba(232,144,90,0.18)" />
          </pattern>
          <pattern id="tm-pattern-flight" width="22" height="22" patternUnits="userSpaceOnUse">
            <rect width="22" height="22" fill="#14150f" />
            <path d="M2 14 Q6 9 10 14 Q14 9 20 14" stroke="rgba(160,201,144,0.24)" strokeWidth="1.1" fill="none" />
          </pattern>
        </defs>

        {/* ══════════════════════════════════════════════════════════════════════ */}
        {/* QUILT VIEW */}
        {/* ══════════════════════════════════════════════════════════════════════ */}
        {viewLayout === "quilt" && (
          <>
        <rect x="0" y="0" width={dims.w} height={dims.h} fill="#1f1c16" />
        <rect x={60} y={70} width={dims.w - 120} height={dims.h - 140} fill="#1b1812" stroke="#3a3126" strokeWidth={2} rx={10} />
        <path d={`M ${dims.w * 0.06} ${cy} H ${dims.w * 0.94}`} stroke="#2a2119" strokeWidth={2} strokeDasharray="5 7" opacity={0.55} />
        <path d={`M ${cx} ${dims.h * 0.08} V ${dims.h * 0.92}`} stroke="#2a2119" strokeWidth={2} strokeDasharray="5 7" opacity={0.55} />
        <rect x={bookBlockCenter.x - 240} y={bookBlockCenter.y - 180} width={480} height={340} rx={10} fill="rgba(201,132,90,0.04)" stroke="#3a2c22" strokeDasharray="6 8" />
        <rect x={eggBlockCenter.x - 200} y={eggBlockCenter.y - 150} width={400} height={280} rx={10} fill="rgba(232,144,90,0.04)" stroke="#3a2c22" strokeDasharray="6 8" />
        <rect x={lawBlockCenter.x - 220} y={lawBlockCenter.y - 120} width={440} height={240} rx={10} fill="rgba(232,213,176,0.035)" stroke="#3a2c22" strokeDasharray="6 8" />

        {animationsEnabled && (
          <>
            {particles.map((p) => (
              <circle
                key={`particle-${p.id}`}
                className="tm-anim-particle"
                cx={`${p.x}%`}
                cy={`${p.y}%`}
                r={p.size}
                fill="#d4c2a8"
                style={{
                  animationDelay: `${p.delay}s`,
                  animationDuration: `${p.duration / speedMultiplier}s`,
                }}
              />
            ))}
          </>
        )}

        {lawPositions.map((law) => (
          <path key={`core-${law.id}`} d={quiltConnectionPath(law.x, law.y, cx, cy, 10)} stroke={law.color} strokeWidth={1.2} strokeOpacity={0.18} strokeDasharray="3 6" fill="none" opacity={eggMode ? 0.05 : 1} />
        ))}

        {eggPositions.flatMap((egg) =>
          egg.appearances.map((appearance: UniverseAppearance, index: number) => {
            const book = bookPositions.find((entry) => entry.id === appearance.book);
            const lit = (hoveredId === egg.id && hoveredType === "egg") || (hoveredId === appearance.book && hoveredType === "book");
            const show = eggMode || lit;
            if (!book || !show) return null;
            return (
              <path
                key={`egg-${egg.id}-${appearance.book}-${index}`}
                className={lit && animationsEnabled ? "tm-connection-active" : ""}
                d={quiltConnectionPath(egg.x, egg.y, book.x, book.y, 14)}
                stroke={egg.color}
                strokeWidth={lit ? 2.5 : 1}
                strokeOpacity={eggMode ? (lit ? 0.85 : 0.15) : (lit ? 0.8 : 0)}
                strokeDasharray={lit ? "8 4" : "3 5"}
                fill="none"
                style={lit && animationsEnabled ? {
                  filter: "url(#tm-glow-filter)",
                  animationDuration: `${1.5 / speedMultiplier}s`,
                } : {}}
              />
            );
          })
        )}

        {lawPositions.flatMap((law) =>
          law.appearances.map((appearance: UniverseAppearance, index: number) => {
            const book = bookPositions.find((entry) => entry.id === appearance.book);
            const lit = (hoveredId === law.id && hoveredType === "law") || (hoveredId === appearance.book && hoveredType === "book" && litLaws.includes(law.id));
            if (!book || !lit) return null;
            return (
              <path
                key={`law-${law.id}-${appearance.book}-${index}`}
                className={animationsEnabled ? "tm-connection-active" : ""}
                d={quiltConnectionPath(law.x, law.y, book.x, book.y, 8)}
                stroke={law.color}
                strokeWidth={2}
                strokeOpacity={0.7}
                strokeDasharray="8 4"
                fill="none"
                style={animationsEnabled ? {
                  filter: "url(#tm-glow-filter)",
                  animationDuration: `${1.5 / speedMultiplier}s`,
                } : {}}
              />
            );
          })
        )}

        {bookPositions.map((book) => {
          const isHovered = hoveredId === book.id && hoveredType === "book";
          const lit = litBooks.includes(book.id) || isHovered;
          const dimmed = eggMode && !litBooks.includes(book.id) && !isHovered;
          const count = contributions.filter((entry) => entry.itemId === book.id).length;
          const size = 54;
          const rotation = quiltRotation(book.id);
          return (
            <g
              key={book.id}
              className="tm-node-hover"
              onClick={() => {
                setSelectedId(book.id);
                setSelectedType("book");
              }}
              onMouseEnter={() => {
                setHoveredId(book.id);
                setHoveredType("book");
              }}
              onMouseLeave={() => {
                setHoveredId(null);
                setHoveredType(null);
              }}
              style={{ cursor: "pointer", opacity: dimmed ? 0.12 : 1, transition: "opacity 0.25s, transform 0.25s", color: book.color }}
            >
              <rect
                x={book.x - size / 2}
                y={book.y - size / 2}
                width={size}
                height={size}
                rx={4}
                ry={4}
                fill="#100d0a"
                stroke={book.color}
                strokeWidth={lit ? 2.5 : 1}
                strokeOpacity={lit ? 0.95 : 0.45}
                transform={`rotate(${rotation} ${book.x} ${book.y})`}
                style={lit ? { filter: animationsEnabled ? "url(#tm-glow-filter)" : undefined } : {}}
              />
              <rect
                x={book.x - size / 2 + 6}
                y={book.y - size / 2 + 6}
                width={size - 12}
                height={size - 12}
                rx={3}
                fill={`url(#${quiltPatternFor(book.id, "book")})`}
                stroke={book.color}
                strokeOpacity={0.35}
                opacity={lit ? 0.9 : 0.78}
                transform={`rotate(${rotation} ${book.x} ${book.y})`}
                className={lit && animationsEnabled ? "tm-anim-pulse" : ""}
                style={animationsEnabled ? { animationDuration: `${4 / speedMultiplier}s` } : {}}
              />
              <text x={book.x} y={book.y + 4} fill="#ede6dc" stroke="#2a1f18" strokeWidth="0.7" paintOrder="stroke" letterSpacing="0.04em" fontSize="10" textAnchor="middle" fontWeight="700" fontFamily="Cormorant Garamond, serif">
                {book.title.length > 14 ? `${book.title.split(" ").slice(0, 2).join(" ")}...` : book.title}
              </text>
              <text
                x={book.x}
                y={book.y + size / 2 + 12}
                fill={book.color}
                fontSize="9"
                textAnchor="middle"
                opacity={lit ? 0.9 : 0.45}
              >
                {book.year}
              </text>
              {count > 0 && (
                <g className={animationsEnabled ? "tm-anim-float" : ""} style={animationsEnabled ? { animationDuration: `${6 / speedMultiplier}s` } : {}}>
                  <rect x={book.x + size / 2 - 14} y={book.y - size / 2 - 8} width={18} height={18} rx={4} fill={book.color} />
                  <text x={book.x + size / 2 - 5} y={book.y - size / 2 + 6} fill="#100d0a" fontSize="10" textAnchor="middle" fontWeight="800">
                    {count}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {eggPositions.map((egg) => {
          const isHovered = hoveredId === egg.id && hoveredType === "egg";
          const lit = litEggs.includes(egg.id) || isHovered;
          const opacity = eggMode ? (lit || isHovered ? 1 : 0.55) : 1;
          // represent egg as a patterned square patch
          const size = 46;
          const count = contributions.filter((entry) => entry.itemId === egg.id).length;
          const rotation = quiltRotation(egg.id);
          return (
            <g
              key={egg.id}
              className="tm-node-hover"
              onClick={() => {
                setSelectedId(egg.id);
                setSelectedType("egg");
              }}
              onMouseEnter={() => {
                setHoveredId(egg.id);
                setHoveredType("egg");
              }}
              onMouseLeave={() => {
                setHoveredId(null);
                setHoveredType(null);
              }}
              style={{ cursor: "pointer", opacity, transition: "opacity 0.3s, transform 0.3s", color: egg.color }}
            >
              <rect x={egg.x - size / 2} y={egg.y - size / 2} width={size} height={size} rx={4} fill="#100d0a" stroke={egg.color} strokeWidth={lit ? 2.5 : 1} strokeOpacity={lit ? 0.95 : 0.4} transform={`rotate(${rotation} ${egg.x} ${egg.y})`} />
              <rect x={egg.x - size / 2 + 6} y={egg.y - size / 2 + 6} width={size - 12} height={size - 12} rx={3} fill={`url(#${quiltPatternFor(egg.id, "egg")})`} stroke={egg.color} strokeOpacity={0.32} opacity={lit ? 0.92 : 0.8} transform={`rotate(${rotation} ${egg.x} ${egg.y})`} className={lit && animationsEnabled ? "tm-anim-pulse" : ""} style={animationsEnabled ? { animationDuration: `${4 / speedMultiplier}s` } : {}} />
              <text x={egg.x} y={egg.y + 4} fill="#ede6dc" stroke="#241a14" strokeWidth="0.65" paintOrder="stroke" fontSize="9" textAnchor="middle">{egg.label.split(" ")[0]}</text>
              {count > 0 && (
                <g className={animationsEnabled ? "tm-anim-float" : ""} style={animationsEnabled ? { animationDuration: `${6 / speedMultiplier}s` } : {}}>
                  <rect x={egg.x + size / 2 - 14} y={egg.y - size / 2 - 8} width={16} height={16} rx={4} fill={egg.color} />
                  <text x={egg.x + size / 2 - 6} y={egg.y - size / 2 + 6} fill="#100d0a" fontSize="9" textAnchor="middle" fontWeight="700">
                    {count}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {lawPositions.map((law) => {
          const isHovered = hoveredId === law.id && hoveredType === "law";
          const lit = litLaws.includes(law.id) || isHovered;
          const count = contributions.filter((entry) => entry.itemId === law.id).length;
          const rotation = quiltRotation(law.id);
          return (
            <g
              key={law.id}
              className="tm-node-hover"
              onClick={() => {
                setSelectedId(law.id);
                setSelectedType("law");
              }}
              onMouseEnter={() => {
                setHoveredId(law.id);
                setHoveredType("law");
              }}
              onMouseLeave={() => {
                setHoveredId(null);
                setHoveredType(null);
              }}
              style={{ cursor: "pointer", opacity: eggMode ? 0.08 : 1, transition: "opacity 0.3s, transform 0.3s", color: law.color }}
            >
              <rect
                x={law.x - 28}
                y={law.y - 28}
                width={56}
                height={56}
                fill="#100d0a"
                stroke={law.color}
                strokeWidth={lit ? 2.5 : 1}
                strokeOpacity={lit ? 0.9 : 0.35}
                rx={3}
                transform={`rotate(${rotation} ${law.x} ${law.y})`}
                style={lit ? { filter: animationsEnabled ? "url(#tm-glow-filter)" : undefined } : {}}
              />
              <rect x={law.x - 20} y={law.y - 20} width={40} height={40} fill={`url(#${quiltPatternFor(law.id, "law")})`} stroke={law.color} strokeOpacity={0.28} rx={3} opacity={lit ? 0.95 : 0.82} transform={`rotate(${rotation} ${law.x} ${law.y})`} className={lit && animationsEnabled ? "tm-anim-pulse" : ""} />
              <text x={law.x} y={law.y + 3} fill="#e8ddd0" stroke="#241d18" strokeWidth="0.6" paintOrder="stroke" fontSize="8" textAnchor="middle">{law.label.split(" ")[0]}</text>
              {count > 0 && (
                <g className={animationsEnabled ? "tm-anim-float" : ""} style={animationsEnabled ? { animationDuration: `${6 / speedMultiplier}s` } : {}}>
                  <rect x={law.x + 20} y={law.y - 28} width={14} height={14} rx={3} fill={law.color} />
                  <text x={law.x + 27} y={law.y - 16} fill="#100d0a" fontSize="9" textAnchor="middle" fontWeight="700">
                    {count}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        <g
          className="tm-node-hover"
          onClick={() => {
            setSelectedId(UNIVERSE_CENTER.id);
            setSelectedType("center");
          }}
          onMouseEnter={() => {
            setHoveredId(UNIVERSE_CENTER.id);
            setHoveredType("center");
          }}
          onMouseLeave={() => {
            setHoveredId(null);
            setHoveredType(null);
          }}
          style={{ cursor: "pointer", opacity: eggMode ? 0.08 : 1, transition: "opacity 0.3s", color: "#e8c87a" }}
        >
          <rect
            x={cx - 82}
            y={cy - 52}
            width={164}
            height={104}
            rx={8}
            fill="#130f0c"
            stroke="#5a4e3e"
            strokeWidth={1.5}
            transform={`rotate(${quiltRotation("center-medallion")} ${cx} ${cy})`}
            className={animationsEnabled ? "tm-anim-shimmer" : ""}
            style={animationsEnabled ? { animationDuration: `${8 / speedMultiplier}s` } : {}}
          />
          <rect
            x={cx - 70}
            y={cy - 40}
            width={140}
            height={80}
            rx={6}
            fill="url(#tm-pattern-history)"
            stroke="#e8c87a"
            strokeOpacity={0.35}
            transform={`rotate(${quiltRotation("center-medallion")} ${cx} ${cy})`}
            className={animationsEnabled ? "tm-anim-pulse" : ""}
            style={animationsEnabled ? { animationDuration: `${6 / speedMultiplier}s` } : {}}
          />
          {animationsEnabled && (
            <circle
              cx={cx}
              cy={cy}
              r={centerR * 1.3}
              fill="none"
              stroke="#e8c87a"
              strokeWidth={0.5}
              strokeOpacity={0.3}
              className="tm-anim-pulse"
              style={{ animationDuration: `${5 / speedMultiplier}s` }}
            />
          )}
          <text x={cx} y={cy - 10} fill="#c9b898" stroke="#241d18" strokeWidth="0.7" paintOrder="stroke" fontSize="10" textAnchor="middle" fontStyle="italic">What does it</text>
          <text x={cx} y={cy + 3} fill="#c9b898" stroke="#241d18" strokeWidth="0.7" paintOrder="stroke" fontSize="10" textAnchor="middle" fontStyle="italic">cost to be</text>
          <text
            x={cx}
            y={cy + 16}
            fill="#e8c87a"
            stroke="#241d18"
            strokeWidth="0.8"
            paintOrder="stroke"
            fontSize="11"
            textAnchor="middle"
            fontStyle="italic"
            fontWeight="600"
            className={animationsEnabled ? "tm-anim-shimmer" : ""}
            style={animationsEnabled ? { animationDuration: `${6 / speedMultiplier}s` } : {}}
          >
            free?
          </text>
        </g>
          </>
        )}

        {/* ══════════════════════════════════════════════════════════════════════ */}
        {/* RIVER VIEW */}
        {/* ══════════════════════════════════════════════════════════════════════ */}
        {viewLayout === "river" && (
          <>
            <rect x="0" y="0" width={dims.w} height={dims.h} fill="#0a0c10" />
            
            {/* River bed / sediment layer */}
            <rect x={cx - 100} y={dims.h - 80} width={200} height={80} fill="#0d1014" />
            
            {/* River water path - main flow */}
            <path
              d={riverPath}
              fill="none"
              stroke="url(#river-gradient)"
              strokeWidth={140}
              strokeLinecap="round"
              opacity={0.6}
            />
            <defs>
              <linearGradient id="river-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1a2a3a" />
                <stop offset="50%" stopColor="#1e3040" />
                <stop offset="100%" stopColor="#0a1520" />
              </linearGradient>
            </defs>
            
            {/* River banks - left */}
            <path
              d={`M ${cx - 180} ${riverPadTop - 60} 
                  Q ${cx - 200} ${cy} ${cx - 160} ${dims.h - riverPadBottom + 40}
                  L ${cx - 260} ${dims.h - riverPadBottom + 40}
                  Q ${cx - 280} ${cy} ${cx - 260} ${riverPadTop - 60} Z`}
              fill="#12100e"
              stroke="#2a2520"
              strokeWidth={1}
            />
            
            {/* River banks - right */}
            <path
              d={`M ${cx + 180} ${riverPadTop - 60} 
                  Q ${cx + 200} ${cy} ${cx + 160} ${dims.h - riverPadBottom + 40}
                  L ${cx + 260} ${dims.h - riverPadBottom + 40}
                  Q ${cx + 280} ${cy} ${cx + 260} ${riverPadTop - 60} Z`}
              fill="#12100e"
              stroke="#2a2520"
              strokeWidth={1}
            />
            
            {/* Animated water particles */}
            {animationsEnabled && Array.from({ length: 20 }).map((_, i) => (
              <circle
                key={`water-particle-${i}`}
                cx={cx + (Math.random() - 0.5) * 80}
                cy={riverPadTop + (i / 20) * riverFlowHeight}
                r={1.5 + Math.random()}
                fill="#4a8ab0"
                opacity={0.3}
                className="tm-anim-particle"
                style={{
                  animationDuration: `${(4 + Math.random() * 4) / speedMultiplier}s`,
                  animationDelay: `${i * 0.3}s`,
                }}
              />
            ))}
            
            {/* Connection lines from symbols to novels */}
            {riverSymbolPositions.flatMap((sym) =>
              sym.appearances.map((app: UniverseAppearance, ai: number) => {
                const book = riverBookPositions.find((b) => b.id === app.book);
                if (!book) return null;
                const lit = (hoveredId === sym.id && hoveredType === "egg") || (hoveredId === book.id && hoveredType === "book");
                return (
                  <path
                    key={`river-conn-${sym.id}-${app.book}-${ai}`}
                    d={`M ${sym.x} ${sym.y} Q ${cx} ${(sym.y + book.y) / 2} ${book.x} ${book.y}`}
                    fill="none"
                    stroke={sym.color}
                    strokeWidth={lit ? 2 : 0.8}
                    strokeOpacity={lit ? 0.7 : 0.15}
                    strokeDasharray={lit ? "none" : "4 6"}
                    style={lit ? { filter: "url(#tm-glow-filter)" } : {}}
                  />
                );
              })
            )}
            
            {/* Novel nodes on banks */}
            {riverBookPositions.map((book) => {
              const isHovered = hoveredId === book.id && hoveredType === "book";
              const lit = litBooks.includes(book.id) || isHovered;
              return (
                <g
                  key={`river-book-${book.id}`}
                  className="tm-node-hover"
                  onClick={() => { setSelectedId(book.id); setSelectedType("book"); }}
                  onMouseEnter={() => { setHoveredId(book.id); setHoveredType("book"); }}
                  onMouseLeave={() => { setHoveredId(null); setHoveredType(null); }}
                  style={{ cursor: "pointer" }}
                >
                  <rect
                    x={book.x - 50}
                    y={book.y - 28}
                    width={100}
                    height={56}
                    rx={6}
                    fill={lit ? "#1a1612" : "#12100d"}
                    stroke={book.color}
                    strokeWidth={lit ? 2 : 1}
                    strokeOpacity={lit ? 0.9 : 0.4}
                    style={lit ? { filter: "url(#tm-glow-filter)" } : {}}
                  />
                  <text x={book.x} y={book.y - 6} fill="#ede6dc" fontSize="11" textAnchor="middle" fontWeight="600">
                    {book.title.length > 18 ? book.title.slice(0, 16) + "..." : book.title}
                  </text>
                  <text x={book.x} y={book.y + 12} fill={book.color} fontSize="10" textAnchor="middle" opacity={0.8}>
                    {book.year}
                  </text>
                </g>
              );
            })}
            
            {/* Symbol nodes floating in river */}
            {riverSymbolPositions.map((sym) => {
              const isHovered = hoveredId === sym.id && hoveredType === "egg";
              const lit = litEggs.includes(sym.id) || isHovered;
              return (
                <g
                  key={`river-sym-${sym.id}`}
                  className={animationsEnabled ? "tm-anim-float" : ""}
                  onClick={() => { setSelectedId(sym.id); setSelectedType("egg"); }}
                  onMouseEnter={() => { setHoveredId(sym.id); setHoveredType("egg"); }}
                  onMouseLeave={() => { setHoveredId(null); setHoveredType(null); }}
                  style={{ cursor: "pointer", animationDuration: `${(5 + Math.random() * 3) / speedMultiplier}s` }}
                >
                  <ellipse
                    cx={sym.x}
                    cy={sym.y}
                    rx={28}
                    ry={18}
                    fill={lit ? "#1a2535" : "#101820"}
                    stroke={sym.color}
                    strokeWidth={lit ? 2 : 1}
                    strokeOpacity={lit ? 0.85 : 0.45}
                    style={lit ? { filter: "url(#tm-glow-filter)" } : {}}
                  />
                  <text x={sym.x} y={sym.y + 4} fill="#c8d4e0" fontSize="9" textAnchor="middle">
                    {sym.label}
                  </text>
                </g>
              );
            })}
            
            {/* Theme nodes in riverbed (submerged) */}
            {riverThemePositions.map((theme) => {
              const isHovered = hoveredId === theme.id && hoveredType === "law";
              return (
                <g
                  key={`river-theme-${theme.id}`}
                  onClick={() => { setSelectedId(theme.id); setSelectedType("law"); }}
                  onMouseEnter={() => { setHoveredId(theme.id); setHoveredType("law"); }}
                  onMouseLeave={() => { setHoveredId(null); setHoveredType(null); }}
                  style={{ cursor: "pointer" }}
                  opacity={isHovered ? 1 : 0.5}
                >
                  <text
                    x={theme.x}
                    y={theme.y}
                    fill={theme.color}
                    fontSize="10"
                    textAnchor="middle"
                    fontStyle="italic"
                    opacity={isHovered ? 1 : 0.6}
                  >
                    {theme.label}
                  </text>
                </g>
              );
            })}
            
            {/* Central question carved into riverbed */}
            <text
              x={cx}
              y={dims.h - 35}
              fill="#4a6070"
              fontSize="13"
              textAnchor="middle"
              fontStyle="italic"
              fontWeight="300"
              letterSpacing="0.1em"
            >
              What does it cost to be free?
            </text>
            
            {/* River mouth / delta at bottom */}
            <path
              d={`M ${cx - 70} ${dims.h - riverPadBottom + 30} 
                  Q ${cx} ${dims.h} ${cx + 70} ${dims.h - riverPadBottom + 30}`}
              fill="none"
              stroke="#1a3040"
              strokeWidth={60}
              strokeLinecap="round"
              opacity={0.4}
            />

            {/* ═══════════════════════════════════════════════════════════════════ */}
            {/* INTERTEXTUAL CONNECTIONS — arcs showing how novels connect */}
            {/* ═══════════════════════════════════════════════════════════════════ */}
            {[
              { from: "tbe", to: "ghtc", label: "Colorism's arc: 45 years", color: "#6A9FD4" },
              { from: "sula", to: "love", label: "Friendships fractured", color: "#C9845A" },
              { from: "beloved", to: "home", label: "Healing communities", color: "#D4A84B" },
              { from: "sos", to: "tb", label: "Cultural authenticity", color: "#7BC9A0" },
              { from: "paradise", to: "beloved", label: "Sacred female spaces", color: "#C97BAF" },
            ].map((conn) => {
              const fromBook = riverBookPositions.find((b) => b.id === conn.from);
              const toBook = riverBookPositions.find((b) => b.id === conn.to);
              if (!fromBook || !toBook) return null;
              const midY = (fromBook.y + toBook.y) / 2;
              const arcX = fromBook.side === "left" ? cx - 280 : cx + 280;
              const lit = hoveredId === conn.from || hoveredId === conn.to;
              return (
                <g key={`intertext-${conn.from}-${conn.to}`} opacity={lit ? 1 : 0.4}>
                  <path
                    d={`M ${fromBook.x} ${fromBook.y} Q ${arcX} ${midY} ${toBook.x} ${toBook.y}`}
                    fill="none"
                    stroke={conn.color}
                    strokeWidth={lit ? 2.5 : 1.5}
                    strokeDasharray="6 4"
                    strokeOpacity={lit ? 0.8 : 0.35}
                  />
                  <text
                    x={arcX + (fromBook.side === "left" ? -10 : 10)}
                    y={midY}
                    fill={conn.color}
                    fontSize="8"
                    textAnchor={fromBook.side === "left" ? "end" : "start"}
                    opacity={lit ? 1 : 0.6}
                    fontStyle="italic"
                  >
                    {conn.label}
                  </text>
                </g>
              );
            })}

            {/* ═══════════════════════════════════════════════════════════════════ */}
            {/* KEY MOMENTS — visual markers at significant river points */}
            {/* ═══════════════════════════════════════════════════════════════════ */}
            {(() => {
              const belovedBook = riverBookPositions.find((b) => b.id === "beloved");
              const sulaBook = riverBookPositions.find((b) => b.id === "sula");
              const tbBook = riverBookPositions.find((b) => b.id === "tb");
              const sosBook = riverBookPositions.find((b) => b.id === "sos");
              return (
                <>
                  {/* Beloved emerging from water — faint figure */}
                  {belovedBook && (
                    <g opacity={hoveredId === "beloved" ? 0.7 : 0.25}>
                      <ellipse cx={cx} cy={belovedBook.y - 5} rx={12} ry={20} fill="#d4a84b" opacity={0.15} />
                      <ellipse cx={cx} cy={belovedBook.y - 18} rx={6} ry={8} fill="#d4a84b" opacity={0.2} />
                      <text x={cx} y={belovedBook.y + 25} fill="#d4a84b" fontSize="7" textAnchor="middle" fontStyle="italic" opacity={0.6}>
                        "Beloved, she my daughter"
                      </text>
                    </g>
                  )}
                  
                  {/* Sula — Chicken Little's ripples */}
                  {sulaBook && animationsEnabled && (
                    <g opacity={hoveredId === "sula" ? 0.8 : 0.3}>
                      <circle cx={cx + 15} cy={sulaBook.y} r={8} fill="none" stroke="#C9845A" strokeWidth={0.8} className="tm-anim-pulse" style={{ animationDuration: `${3 / speedMultiplier}s` }} />
                      <circle cx={cx + 15} cy={sulaBook.y} r={16} fill="none" stroke="#C9845A" strokeWidth={0.5} className="tm-anim-pulse" style={{ animationDuration: `${4 / speedMultiplier}s`, animationDelay: "0.5s" }} />
                      <circle cx={cx + 15} cy={sulaBook.y} r={24} fill="none" stroke="#C9845A" strokeWidth={0.3} className="tm-anim-pulse" style={{ animationDuration: `${5 / speedMultiplier}s`, animationDelay: "1s" }} />
                      <text x={cx + 15} y={sulaBook.y + 35} fill="#C9845A" fontSize="7" textAnchor="middle" fontStyle="italic" opacity={0.5}>
                        ripples that never stop
                      </text>
                    </g>
                  )}
                  
                  {/* Tar Baby — river opens to Caribbean sea */}
                  {tbBook && (
                    <g opacity={hoveredId === "tb" ? 0.8 : 0.35}>
                      <path
                        d={`M ${cx - 50} ${tbBook.y + 30} Q ${cx} ${tbBook.y + 50} ${cx + 50} ${tbBook.y + 30}`}
                        fill="none"
                        stroke="#1a4050"
                        strokeWidth={40}
                        opacity={0.4}
                      />
                      <text x={cx} y={tbBook.y + 45} fill="#5a9ab0" fontSize="7" textAnchor="middle" fontStyle="italic" opacity={0.6}>
                        → Caribbean passage
                      </text>
                    </g>
                  )}
                  
                  {/* Song of Solomon — flight over water */}
                  {sosBook && (
                    <g opacity={hoveredId === "sos" ? 0.8 : 0.3}>
                      <path d="M0 0 Q5 -8 10 0 Q15 -8 20 0" stroke="#7BC9A0" strokeWidth={1.2} fill="none" transform={`translate(${cx - 10}, ${sosBook.y - 25})`} />
                      <text x={cx} y={sosBook.y - 35} fill="#7BC9A0" fontSize="7" textAnchor="middle" fontStyle="italic" opacity={0.6}>
                        "If you surrendered to the air..."
                      </text>
                    </g>
                  )}
                </>
              );
            })()}

            {/* ═══════════════════════════════════════════════════════════════════ */}
            {/* FLOATING QUOTES — key lines drifting in the current */}
            {/* ═══════════════════════════════════════════════════════════════════ */}
            {[
              { text: '"Love your flesh"', y: 0.2, x: -40, color: "#D4A84B" },
              { text: '"This is not a story to pass on"', y: 0.35, x: 30, color: "#D4A84B" },
              { text: '"We was girls together"', y: 0.45, x: -25, color: "#C9845A" },
              { text: '"You your best thing"', y: 0.55, x: 20, color: "#D4A84B" },
              { text: '"Quiet as it\'s kept"', y: 0.15, x: 35, color: "#6A9FD4" },
              { text: '"Here stands a man"', y: 0.75, x: -30, color: "#C9C47B" },
              { text: '"They shoot the white girl first"', y: 0.6, x: 15, color: "#C97BAF" },
            ].map((quote, i) => (
              <text
                key={`river-quote-${i}`}
                x={cx + quote.x}
                y={riverPadTop + quote.y * riverFlowHeight}
                fill={quote.color}
                fontSize="8"
                textAnchor="middle"
                fontStyle="italic"
                opacity={0.45}
                className={animationsEnabled ? "tm-anim-drift" : ""}
                style={animationsEnabled ? { animationDuration: `${(20 + i * 3) / speedMultiplier}s`, animationDelay: `${i * 2}s` } : {}}
              >
                {quote.text}
              </text>
            ))}

            {/* ═══════════════════════════════════════════════════════════════════ */}
            {/* ERA MARKERS — historical periods along the riverbank */}
            {/* ═══════════════════════════════════════════════════════════════════ */}
            {[
              { label: "Early Works", year: "1970–1981", y: 0.15 },
              { label: "Peak Period", year: "1987–1997", y: 0.45 },
              { label: "Late Career", year: "2003–2019", y: 0.8 },
            ].map((era, i) => (
              <g key={`era-${i}`} opacity={0.4}>
                <text
                  x={i % 2 === 0 ? cx - 220 : cx + 220}
                  y={riverPadTop + era.y * riverFlowHeight}
                  fill="#5a5040"
                  fontSize="9"
                  textAnchor={i % 2 === 0 ? "end" : "start"}
                  fontWeight="600"
                >
                  {era.label}
                </text>
                <text
                  x={i % 2 === 0 ? cx - 220 : cx + 220}
                  y={riverPadTop + era.y * riverFlowHeight + 12}
                  fill="#4a4030"
                  fontSize="8"
                  textAnchor={i % 2 === 0 ? "end" : "start"}
                >
                  {era.year}
                </text>
              </g>
            ))}

            {/* ═══════════════════════════════════════════════════════════════════ */}
            {/* RIVERBED THEMES — more ideas carved into the sediment */}
            {/* ═══════════════════════════════════════════════════════════════════ */}
            {[
              { text: "rememory", x: -120 },
              { text: "the ancestor", x: -40 },
              { text: "Black interiority", x: 50 },
              { text: "language as action", x: 140 },
            ].map((idea, i) => (
              <text
                key={`riverbed-idea-${i}`}
                x={cx + idea.x}
                y={dims.h - 55}
                fill="#3a4a5a"
                fontSize="8"
                textAnchor="middle"
                fontStyle="italic"
                opacity={0.5}
              >
                {idea.text}
              </text>
            ))}

            {/* Middle Passage indicator at river source */}
            <g opacity={0.5}>
              <text
                x={cx}
                y={riverPadTop - 30}
                fill="#4a6080"
                fontSize="10"
                textAnchor="middle"
                fontWeight="300"
                letterSpacing="0.15em"
              >
                THE MIDDLE PASSAGE
              </text>
              <text
                x={cx}
                y={riverPadTop - 15}
                fill="#3a5060"
                fontSize="8"
                textAnchor="middle"
                fontStyle="italic"
              >
                "Sixty Million and more"
              </text>
            </g>

            {/* Legacy at river delta */}
            <g opacity={0.5}>
              <text
                x={cx}
                y={dims.h - 15}
                fill="#4a6080"
                fontSize="9"
                textAnchor="middle"
                letterSpacing="0.1em"
              >
                MORRISON'S LEGACY → FUTURE WATERS
              </text>
            </g>
          </>
        )}

        {/* ══════════════════════════════════════════════════════════════════════ */}
        {/* TREE VIEW */}
        {/* ══════════════════════════════════════════════════════════════════════ */}
        {viewLayout === "tree" && (
          <>
            <rect x="0" y="0" width={dims.w} height={dims.h} fill="#0a0908" />
            
            {/* Ground line */}
            <rect x={0} y={dims.h - 80} width={dims.w} height={80} fill="#0d0b09" />
            <path d={`M 0 ${dims.h - 80} H ${dims.w}`} stroke="#2a2318" strokeWidth={2} />
            
            {/* Roots (themes) */}
            {treeRootPositions.map((root, i) => {
              const isHovered = hoveredId === root.id && hoveredType === "law";
              return (
                <g key={`tree-root-${root.id}`}>
                  <path
                    d={`M ${treeBase.x} ${treeBase.y} 
                        Q ${(treeBase.x + root.x) / 2} ${treeBase.y + 30} 
                        ${root.x} ${root.y}`}
                    fill="none"
                    stroke={isHovered ? root.color : "#3a2d20"}
                    strokeWidth={isHovered ? 4 : 2 + (i % 2)}
                    strokeOpacity={isHovered ? 0.9 : 0.5}
                    style={isHovered ? { filter: "url(#tm-glow-filter)" } : {}}
                  />
                  <text
                    x={root.x}
                    y={root.y + 14}
                    fill={isHovered ? root.color : "#5a4a3a"}
                    fontSize="9"
                    textAnchor="middle"
                    fontStyle="italic"
                    onClick={() => { setSelectedId(root.id); setSelectedType("law"); }}
                    onMouseEnter={() => { setHoveredId(root.id); setHoveredType("law"); }}
                    onMouseLeave={() => { setHoveredId(null); setHoveredType(null); }}
                    style={{ cursor: "pointer" }}
                  >
                    {root.label}
                  </text>
                </g>
              );
            })}
            
            {/* Tap root - central question */}
            <path
              d={`M ${treeBase.x} ${treeBase.y} V ${dims.h + 20}`}
              stroke="#4a3a28"
              strokeWidth={8}
              strokeLinecap="round"
            />
            <text
              x={treeBase.x}
              y={dims.h - 10}
              fill="#8a7a5a"
              fontSize="10"
              textAnchor="middle"
              fontStyle="italic"
            >
              What does it cost to be free?
            </text>
            
            {/* Main trunk */}
            <path
              d={`M ${treeBase.x} ${treeBase.y} 
                  Q ${treeBase.x - 10} ${(treeBase.y + treeTrunkTop.y) / 2} 
                  ${treeTrunkTop.x} ${treeTrunkTop.y}`}
              fill="none"
              stroke="#5a4a38"
              strokeWidth={20}
              strokeLinecap="round"
            />
            <path
              d={`M ${treeBase.x} ${treeBase.y} 
                  Q ${treeBase.x + 8} ${(treeBase.y + treeTrunkTop.y) / 2 + 20} 
                  ${treeTrunkTop.x} ${treeTrunkTop.y}`}
              fill="none"
              stroke="#4a3a28"
              strokeWidth={14}
              strokeLinecap="round"
            />
            
            {/* Branches (novels) */}
            {treeBranchPositions.map((book, i) => {
              const isHovered = hoveredId === book.id && hoveredType === "book";
              const lit = litBooks.includes(book.id) || isHovered;
              const trunkY = treeBase.y - (i / treeBranchPositions.length) * (treeBase.y - treeTrunkTop.y) * 0.9;
              const branchThickness = 4 + (treeBranchPositions.length - i) * 0.8;
              
              return (
                <g key={`tree-branch-${book.id}`}>
                  {/* Branch line */}
                  <path
                    d={`M ${cx} ${trunkY} 
                        Q ${(cx + book.x) / 2} ${trunkY - 20} 
                        ${book.x} ${book.y}`}
                    fill="none"
                    stroke={lit ? book.color : "#4a3a28"}
                    strokeWidth={lit ? branchThickness + 2 : branchThickness}
                    strokeLinecap="round"
                    strokeOpacity={lit ? 0.9 : 0.6}
                    style={lit ? { filter: "url(#tm-glow-filter)" } : {}}
                  />
                  
                  {/* Book node at branch end */}
                  <g
                    className="tm-node-hover"
                    onClick={() => { setSelectedId(book.id); setSelectedType("book"); }}
                    onMouseEnter={() => { setHoveredId(book.id); setHoveredType("book"); }}
                    onMouseLeave={() => { setHoveredId(null); setHoveredType(null); }}
                    style={{ cursor: "pointer" }}
                  >
                    <ellipse
                      cx={book.x}
                      cy={book.y}
                      rx={52}
                      ry={28}
                      fill={lit ? "#1a1410" : "#12100c"}
                      stroke={book.color}
                      strokeWidth={lit ? 2.5 : 1.5}
                      strokeOpacity={lit ? 0.95 : 0.5}
                      style={lit ? { filter: "url(#tm-glow-filter)" } : {}}
                    />
                    <text x={book.x} y={book.y - 4} fill="#ede6dc" fontSize="10" textAnchor="middle" fontWeight="600">
                      {book.title.length > 16 ? book.title.slice(0, 14) + "..." : book.title}
                    </text>
                    <text x={book.x} y={book.y + 12} fill={book.color} fontSize="9" textAnchor="middle" opacity={0.75}>
                      {book.year}
                    </text>
                  </g>
                </g>
              );
            })}
            
            {/* Leaves (symbols) */}
            {treeLeafPositions.map((leaf) => {
              const isHovered = hoveredId === leaf.id && hoveredType === "egg";
              const lit = litEggs.includes(leaf.id) || isHovered;
              return (
                <g
                  key={`tree-leaf-${leaf.id}`}
                  className={animationsEnabled ? "tm-anim-float" : ""}
                  onClick={() => { setSelectedId(leaf.id); setSelectedType("egg"); }}
                  onMouseEnter={() => { setHoveredId(leaf.id); setHoveredType("egg"); }}
                  onMouseLeave={() => { setHoveredId(null); setHoveredType(null); }}
                  style={{ cursor: "pointer", animationDuration: `${(4 + Math.random() * 3) / speedMultiplier}s` }}
                >
                  <ellipse
                    cx={leaf.x}
                    cy={leaf.y}
                    rx={18}
                    ry={10}
                    fill={lit ? `${leaf.color}40` : `${leaf.color}20`}
                    stroke={leaf.color}
                    strokeWidth={lit ? 1.5 : 0.8}
                    strokeOpacity={lit ? 0.9 : 0.5}
                    transform={`rotate(${(leaf.x % 60) - 30} ${leaf.x} ${leaf.y})`}
                    style={lit ? { filter: "url(#tm-glow-filter)" } : {}}
                  />
                  <text
                    x={leaf.x}
                    y={leaf.y + 3}
                    fill={lit ? "#ede6dc" : "#a09080"}
                    fontSize="7"
                    textAnchor="middle"
                    transform={`rotate(${(leaf.x % 60) - 30} ${leaf.x} ${leaf.y})`}
                  >
                    {leaf.label.split(" ")[0]}
                  </text>
                </g>
              );
            })}
            
            {/* Canopy outline for atmosphere */}
            <ellipse
              cx={cx}
              cy={treeTrunkTop.y - 60}
              rx={dims.w * 0.35}
              ry={dims.h * 0.22}
              fill="none"
              stroke="#2a3020"
              strokeWidth={1}
              strokeDasharray="8 12"
              opacity={0.3}
            />

            {/* Top bush for central ideas */}
            <g>
              <ellipse
                cx={cx}
                cy={treeTrunkTop.y - 140}
                rx={dims.w * 0.18}
                ry={dims.h * 0.08}
                fill="rgba(28, 36, 28, 0.75)"
                stroke="#3f4a36"
                strokeWidth={1.5}
                opacity={0.85}
              />
              <ellipse
                cx={cx}
                cy={treeTrunkTop.y - 140}
                rx={dims.w * 0.14}
                ry={dims.h * 0.06}
                fill="rgba(46, 58, 40, 0.55)"
                stroke="#495443"
                strokeWidth={1}
                opacity={0.9}
              />
              <text
                x={cx}
                y={treeTrunkTop.y - 135}
                fill="#d3c7b8"
                fontSize="11"
                textAnchor="middle"
                fontWeight="600"
                letterSpacing="0.06em"
              >
                Central Ideas
              </text>
              <text
                x={cx}
                y={treeTrunkTop.y - 120}
                fill="#9e9182"
                fontSize="9"
                textAnchor="middle"
                fontStyle="italic"
              >
                rememory · freedom · community · motherhood · language
              </text>
            </g>
          </>
        )}
      </svg>

      {hoveredId && !selectedItem && hoverLabels.map((label, index) => (
        <div key={`${label.bookId}-${index}`} style={{ position: "absolute", left: `${(label.fx / dims.w) * 100}%`, top: `${(label.fy / dims.h) * 100}%`, transform: "translate(-50%, -50%)", zIndex: 15, maxWidth: 220 }}>
          <div style={{ background: "rgba(10,8,6,0.96)", border: `1px solid ${label.color}40`, borderRadius: 7, padding: "6px 12px", textAlign: "center" }}>
            <div style={{ color: label.color, fontSize: 9, marginBottom: 3 }}>{bookMap[label.bookId]?.title}</div>
            <div style={{ color: "#c0b5a8", fontSize: 11, fontStyle: "italic", lineHeight: 1.4 }}>{label.text}</div>
          </div>
        </div>
      ))}

      {selectedItem && (
        <UniverseDetailPanel
          item={selectedItem}
          type={selectedType || "center"}
          contributions={contributions}
          onAddContribution={onAddContribution}
          onRemoveContribution={onRemoveContribution}
          onClose={() => {
            setSelectedId(null);
            setSelectedType(null);
          }}
          bookMap={bookMap}
        />
      )}
    </div>
  );
}

const morrisonResponses: Record<string, string[]> = {
  greeting: [
    "Welcome. This is a literary guide to Toni Morrison's work — her nine novels, her essays, her Nobel lecture, and the ideas that run through all of it. Ask me anything about the texts, about her craft, about what a passage means. I'm here to think alongside you, not to lecture.",
    "Hey, glad you're here. Whether you've read every Morrison novel or you're just starting, I can help you navigate her work. Ask about a specific book, a character, a theme — or just tell me what's on your mind and we'll find a way in.",
    "Hello. I specialize in Morrison's body of work — Beloved, Sula, Song of Solomon, The Bluest Eye, Paradise, Love, Home, God Help the Child, and The Source of Self-Regard. Ask me about the texts, about what Morrison said in interviews, or about how the novels connect to each other.",
  ],
  aboutMorrison: [
    "Morrison grew up Chloe Wofford in Lorain, Ohio — a steel town on Lake Erie. In the Paris Review interview (1993) she described her family as \"intimate with the supernatural\" and said her mother sang constantly. Her father, who worked three jobs, had witnessed two lynchings as a child in Georgia, which shaped his deep distrust of white people. She studied English at Howard and Cornell, edited at Random House (championing Black writers like Gayl Jones and Angela Davis), and didn't publish her first novel until she was nearly 40.",
    "Morrison was born in 1931 and died in 2019. She won the Pulitzer for Beloved (1988) and the Nobel Prize in Literature (1993). In her Nobel lecture, she argued that language is \"partly the measure of our lives\" — that oppressive language \"does more than represent violence; it is violence.\" She always centered Black interiority: in interviews she said she wrote for Black people, \"not exclusively, but centrally,\" and refused to translate her work for a white gaze.",
    "Interesting question. Morrison was an editor at Random House before she became a famous novelist, and she said that experience taught her discipline. In the Paris Review, she described writing before dawn — \"I watch the light come. It enables me.\" She also said she never based characters on real people: \"In fiction, I feel most intelligent, most free, when my characters are fully invented people.\"",
  ],
  beloved: [
    "Beloved grew out of the historical case of Margaret Garner, who escaped slavery in 1856 and, when caught, killed her two-year-old daughter rather than let her be taken back. Morrison said in interviews that she was haunted by Garner's calm — she wasn't insane, she simply decided \"they will not live like that.\" The novel asks: what kind of love, and what kind of world, could produce that decision?\n\nThe ghost who appears isn't just Sethe's dead child — she's a figure for everything slavery consumed. Morrison deliberately left Beloved's identity ambiguous: she could be the literal ghost, a survivor of the Middle Passage, or an embodiment of collective grief. The text supports all three readings, and Morrison seemed uninterested in collapsing them into one.",
    "The central tension of Beloved is Paul D's accusation: \"Your love is too thick.\" Morrison stages this as a genuine question, not a settled judgment. The novel shows Sethe's infanticide as both an act of radical maternal love and a devastating violation. Morrison told the Paris Review that the line she kept hearing was: \"It was the right thing to do, but she had no right to do it.\" That irresolvable contradiction is the engine of the whole book.\n\nDenver's arc provides the counterpoint — she eventually steps off the porch at 124, choosing to let the future matter more than the past. But even then, Morrison doesn't let you forget: Denver carries every story Sethe ever told her.",
    "One way into Beloved is through its structure. Morrison uses non-linear time deliberately — the past doesn't stay in the past. Sethe calls it \"rememory,\" and the novel's form enacts that: memories intrude without warning, disrupting chronology the way trauma disrupts a life. Baby Suggs's sermon in the Clearing (\"Love your flesh\") is arguably the moral center, but the novel resists a single center. It's designed to make the reader experience the disorientation of living with unprocessed history.",
  ],
  bluestEye: [
    "The Bluest Eye (1970) was Morrison's first novel, and she wrote it because of something that happened in childhood — a friend told her she wanted blue eyes. Morrison said she thought the girl was \"insane,\" but later understood: her friend had internalized the culture's definition of beauty so completely that she believed her own features were worthless.\n\nPecola Breedlove is the tragic center. She doesn't resist what Morrison called \"the master narrative\" — the ideological script that says white features equal beauty and Black features equal ugliness. The Dick-and-Jane primer that opens each section is Morrison's formal device for showing how that master narrative operates: the \"ideal\" white family becomes increasingly garbled, reflecting Pecola's world falling apart.",
    "People sometimes read The Bluest Eye as just being about beauty standards, but it's more structural than that. Morrison is tracking how racism becomes internalized — how it moves from an external system of oppression into the interior life. Cholly Breedlove's rape of Pecola is the most violent moment, but Morrison (in her 1993 foreword) said the real crime is the \"total erasure\" of Pecola's self — a world that made a child believe she was ugly. The novel asks who is responsible: not just Cholly, but the entire culture.\n\nClaudia provides the critical counterpoint. She's the one who tears apart the white dolls — the only child in the novel who resists the narrative, at least for a while.",
    "One thing Morrison insisted on in interviews: The Bluest Eye is not about one girl's tragedy. It's about how an entire community participates in the destruction of a child. She used the marigold metaphor deliberately — Claudia and Frieda plant seeds that won't grow, and the failure is ecological. The soil itself is poisoned. Morrison said she was trying to show that Pecola's madness is not individual pathology but the logical outcome of a racist beauty culture.",
  ],
  sula: [
    "Sula (1973) is built around the friendship between Sula Peace and Nel Wright, but Morrison uses that friendship to ask a bigger question: what happens when a woman refuses to play by community rules? Sula returns to the Bottom after a ten-year absence and lives on her own terms — she takes lovers, she puts Eva in a nursing home, she makes no apologies. The community reads her as evil, but Morrison never confirms that judgment. As she wrote in her foreword to the novel, Sula is \"available to her own imagination.\"\n\nThe key moment is when Sula sleeps with Nel's husband, Jude. This isn't just a betrayal plot — it forces the question of whether Sula even recognizes the same rules Nel does. Morrison refuses to make Sula a villain or a hero. She's a person who lives without the safety net of convention, and the novel tracks the cost.",
    "The Bottom — the Black neighborhood perched on a hill after a white landowner's cruel joke — is as much a character as Sula or Nel. Morrison shows it as a community that holds people together and suffocates them simultaneously. When Sula dies, the community briefly thrives, but then falls apart at the tunnel collapse. Morrison seems to be saying that even a scapegoat serves a structural purpose.\n\nSula's most famous line — \"I know what every Black woman in this country is doing. Dying. Just like me. But the difference is they dying like a stump. Me, I'm going down like one of those redwoods\" — captures her refusal to diminish herself. Whether you admire or pity her depends on where you stand, and Morrison designed it that way.",
  ],
  paradise: [
    "Paradise (1997) opens with one of Morrison's most striking sentences: \"They shoot the white girl first.\" Then she never tells you which one she is. That deliberate withholding is the novel's thesis in miniature: the men of Ruby, Oklahoma, attack the Convent women because they need to define an enemy to protect their idea of purity. Morrison is examining what happens when a community's founding myth — in this case, an all-Black town built as a refuge from racism — hardens into its own form of exclusion.\n\nThe 8-rock families (so dark-skinned they're called \"8-rock\" after a deep coal seam) prize their racial purity. The irony Morrison stages is devastating: a community founded to escape racial oppression reproduces the same logic of exclusion, targeting women who don't conform.",
    "The Convent women — Mavis, Gigi, Seneca, Pallas, and Consolata — are each carrying private damage, and the Convent becomes a space where they can exist outside the surveillance of Ruby's patriarchs. Morrison doesn't romanticize the Convent; it's messy and unresolved. But she's clearly interested in what happens when women create a community that doesn't answer to male authority.\n\nThe ending — where the Convent women seem to reappear after being killed — is one of Morrison's most deliberate ambiguities. She leaves it open: resurrection, hallucination, or metaphor? The text supports all three. Morrison told interviewers that the novel is about \"how paradise is only paradise for some people.\"",
  ],
  lovebook: [
    "Love (2003) is a complicated novel even by Morrison's standards. It's structured around the figure of Bill Cosey — a man who is dead before the novel begins but whose influence poisons every relationship in the book. The narrator, L, is also dead, speaking from beyond the grave. Morrison layers grievance upon grievance: Heed and Christine, once childhood friends, spend decades fighting over Cosey's legacy.\n\nThe novel's central question is whether \"love\" is even the right word for what these characters experience. Morrison is exploring possessive love, corrosive love, love as inheritance and as weapon. The title is deliberately ironic — almost nothing in the book looks like love in any simple sense.",
    "What makes Love especially difficult is that Morrison distributes sympathy unevenly and keeps shifting it. Heed married Cosey when she was eleven — which makes her a victim of abuse, though the novel doesn't dwell on that framing. Christine's sense of betrayal is real but also self-serving. Morrison asks the reader to hold multiple truths at once: that Cosey was a predator, that the women's grievances are real, and that their war destroyed something that could have been saved.\n\nL's narration from death connects this novel to Beloved's ghost and Paradise's ambiguous resurrections — Morrison kept returning to voices from the other side as a narrative strategy.",
  ],
  home: [
    "Home (2012) follows Frank Money, a Korean War veteran, as he travels from the Pacific Northwest back to Lotus, Georgia, to save his sister Cee from a doctor who has been experimenting on her. It's one of Morrison's shortest novels, but it's dense. Frank carries war trauma — memories of violence he committed and witnessed — and the journey home forces him to confront what he's buried.\n\nMorrison said she wanted to write about a man who has to learn what it means to be a man without violence. Frank's PTSD is not decorative; it shapes the novel's fragmented narration. The chapters alternate between a close third person and Frank's direct address to an unnamed interlocutor (possibly Morrison herself), where he corrects the record: \"I have to say something about all that you think you know.\"",
    "Cee's rescue by the neighborhood women is one of Morrison's most powerful community scenes. They don't take Cee to a hospital — they heal her with folk medicine, quilts, and unflinching honesty. Miss Ethel tells her: \"Look to yourself. You free. Nothing and nobody is obliged to save you but you.\" Morrison grounds healing not in institutional care but in intergenerational knowledge.\n\nThe novel also confronts medical racism directly — the white doctor who experiments on Cee is performing the kind of violations that echo the Tuskegee experiments. Morrison doesn't explain this for the reader; she trusts you to see the history.",
  ],
  godHelpTheChild: [
    "God Help the Child (2015) is Morrison's last novel, and it's her most contemporary — set in the present day with characters who have cell phones and use social media. Bride (born Lula Ann) is a cosmetics executive whose dark skin was weaponized against her by her mother, Sweetness. Morrison said she wanted to \"separate color from race\" — to show that colorism within Black communities operates as its own system of hierarchy.\n\nThe novel uses magical realism: when Bride starts losing her adult body (her earring holes close, her pubic hair disappears), Morrison is literalizing the idea that childhood trauma doesn't stay in childhood. It lives in the body. The regression is both metaphor and plot device.",
    "Sweetness's opening monologue is one of Morrison's most uncomfortable pieces of writing. She's a light-skinned Black mother who recoils from her own dark-skinned daughter, and she narrates her cruelty as protection: \"It's not my fault. So you can't blame me.\" Morrison doesn't excuse Sweetness, but she does show the structure of colorism that produced her — a system where proximity to whiteness meant safety.\n\nCritics were divided on this novel. Some felt it was too schematic compared to Morrison's earlier work; others argued its directness was the point. Morrison herself said she wanted to write something that showed how \"old wounds\" remain active in the present, even when the original context has changed.",
  ],
  songOfSolomon: [
    "Song of Solomon (1977) follows Milkman Dead from privileged detachment in Michigan to ancestral discovery in Virginia. His journey south is a quest narrative, but Morrison subverts the genre: Milkman doesn't find treasure (the gold is a red herring), he finds a song. The children's rhyme he hears in Shalimar encodes his family's history — that his great-grandfather Solomon could fly, and flew back to Africa.\n\nMorrison uses the Flying Africans myth not as fantasy but as a form of historical memory that operates outside written records. When Milkman finally leaps from the cliff at the end, it's ambiguous — death or flight? — but Morrison's emphasis is on the fact that he's finally willing to risk something. Pilate, who carries her father's name in a brass box earring and has no navel, is the novel's moral compass: \"You can't just fly on off and leave a body.\"",
    "Pilate is one of Morrison's most fully realized characters. She's born without a navel (Morrison takes this from folklore), she makes wine, she carries a geography of the dead in her earring. She tells Milkman: \"I wish I'd a knowed more people. I would of loved 'em all. If I'd a knowed more, I would a loved more.\" Morrison said Pilate is \"available for almost infinite love — if you need her, she'll deliver.\"\n\nThe other axis of the novel is Guitar Bains, Milkman's friend who joins the Seven Days — a group that avenges racist murders by killing white people in kind. Morrison doesn't endorse Guitar's path, but she doesn't dismiss it either. She shows how violence breeds violence and how righteous anger can become its own prison. The friendship between Milkman and Guitar, and its collapse, is one of Morrison's most painful explorations of how politics can destroy intimacy.",
  ],
  sourceOfSelfRegard: [
    "The Source of Self-Regard (2019) collects Morrison's nonfiction — essays, speeches, and meditations spanning decades. It includes her 1993 Nobel lecture, which argued that language is not merely a tool but \"partly the measure of our lives,\" and that oppressive language \"does more than represent violence; it is violence; does more than represent the limits of knowledge; it limits knowledge.\"\n\nThe collection also includes \"Unspeakable Things Unspoken\" (1988), where Morrison lays out her aesthetic project most explicitly — arguing that Black literature has its own formal traditions that shouldn't be measured against European norms. She examines the opening sentences of each of her novels, explaining her craft choices with rare directness. If you want to understand how Morrison thought about her own work, that essay is essential.",
    "Several pieces in the collection address what Morrison called \"the master narrative\" — the ideological stories that cultures impose on marginalized people. In \"Racism and Fascism\" she draws connections between racial oppression and fascist political movements. In \"The War on Error\" she warns about the corruption of language in public life.\n\nFor students, The Source of Self-Regard is invaluable because Morrison speaks directly about her intentions, her methods, and her politics in a way the novels deliberately resist. The novels are designed to make you do the interpretive work; the essays show you the framework she was working from — without reducing the novels to illustrations of her arguments.",
  ],
  morrisonBeliefs: [
    "Morrison was explicit about some things and deliberately evasive about others. She said clearly (Paris Review, 1993) that she wrote for a Black audience: \"I stood at the border, stood at the edge, and claimed it as central... and let the rest of the world move over to where I was.\" She argued that Black literature has its own aesthetic — rooted in oral tradition, in music, in call-and-response — and resisted being measured against European forms.\n\nOn the question of what her novels \"mean,\" she was more guarded. She designed her books to support multiple interpretations and said she didn't want to close down reading possibilities. When asked about Beloved's identity (ghost? Middle Passage survivor? projection?), she didn't choose one. That's not evasion — it's her aesthetic commitment to keeping the text alive and open.",
    "In her Nobel lecture, Morrison argued that the vitality of language lies in its ability to \"limn the actual, imagined, and possible lives of its speakers, readers, writers.\" She was deeply suspicious of language used to exclude, to dominate, to flatten complexity. She saw this as connected to her fiction: the novels demand active reading because passive consumption is, in her view, a form of complicity.\n\nShe was also clear about not wanting to be called a \"poetic writer\" — she felt the label \"marginalizes the work and denies my stories their power.\" She embraced \"Black woman writer\" as a description, drawing an analogy to Joyce: \"He didn't have to explain being Irish. I shouldn't have to explain being Black.\"",
  ],
  craft: [
    "Morrison was a deeply intentional craftsperson. In \"Unspeakable Things Unspoken\" she analyzed her own opening sentences, explaining how each novel's first line establishes its central tension. Beloved opens with \"124 was spiteful\" — a number, not a name, because the house has lost its humanity. The Bluest Eye begins with the Dick-and-Jane primer, then distorts it, because the novel is about the destruction of a master narrative.\n\nShe described her prose as working like music — specifically Black music. She wanted the \"elision\" and \"disruption\" of jazz, the participatory quality of gospel. In the Paris Review she said: \"I want my fiction to urge the reader into active participation.\" This is why her novels resist easy summary: the form is part of the meaning.",
    "On characters, Morrison insisted she never based them on real people. \"In fiction, I feel most intelligent, most free, when my characters are fully invented people.\" She was interested in interior life — not psychology in the Western clinical sense, but the full complexity of how people experience their own existence under extreme pressure.\n\nHer use of non-linear time is deliberate and connected to her view of memory: \"The past is not simply there, waiting to be discovered. We construct it.\" Her novels enact this through structure — Beloved's disrupted chronology mimics trauma's intrusion on the present; Jazz's narrator who corrects herself mimics improvisation; Paradise withholds the identity of the \"white girl\" because racial identification is the violence the novel is tracking.",
  ],
  readingRecommendations: [
    "If you're thinking about who to read alongside Morrison, start with the writers she was in conversation with. James Baldwin was a close friend — she gave the eulogy at his funeral (1987) and said he \"gave me a language to dwell in.\" Zora Neale Hurston's Their Eyes Were Watching God shares Morrison's interest in Black vernacular as a literary language.\n\nFor more contemporary writers who carry forward some of Morrison's concerns: Jesmyn Ward (Sing, Unburied, Sing) works with Southern landscape and trauma in ways that echo Morrison. Edwidge Danticat (The Farming of Bones, Breath, Eyes, Memory) explores memory and diaspora with similar complexity. Gloria Naylor (The Women of Brewster Place) was directly influenced by Morrison. And if you want the critical framework, look at Houston Baker, Hortense Spillers (\"Mama's Baby, Papa's Maybe\"), and Henry Louis Gates Jr.",
  ],
  conversational: [
    "That's a good question. Let me think about which Morrison text connects most directly... Actually, can you say a bit more about what you're interested in? I want to point you to the right novel or essay rather than give a generic answer.",
    "I'm not sure there's one definitive answer to that, which is very Morrison — she designed her work to resist single interpretations. But here's how I'd think about it: start with what the text actually shows, then consider what different readers might make of it.",
    "Interesting thought. Morrison would probably push back on any framing that makes it too neat — her work lives in the contradictions. But let me try to engage with what you're getting at.",
    "I want to be honest — I'm not sure I know the answer to that definitively. But I can tell you what the texts suggest, and what Morrison said in interviews that might be relevant.",
    "That connects to something Morrison explored across multiple novels. Rather than picking just one, let me show you how the idea evolves from her earlier work to her later books.",
    "Good question. The short answer is: it's complicated, and Morrison would be suspicious of any simple version. The longer answer involves looking at what the text actually does, not just what it says.",
  ],
  memory: [
    "Memory is arguably the engine of Morrison's entire body of work. In Beloved, Sethe uses the word \"rememory\" — not just remembering, but encountering the past as a physical presence. She tells Denver that a rememory can be stumbled into by someone who wasn't even there: \"If a house burns down, it's gone, but the place — the picture of it — stays, and not just in my rememory, but out there, in the world.\" Morrison makes memory a shared, material thing, not a private mental event.\n\nThis connects to Home, where Frank Money's war memories operate on their own timeline — intruding, replaying, refusing to be ordered. And in Song of Solomon, the children's song that encodes Solomon's flight is a form of collective memory that has survived outside written history. Morrison consistently argues that the past isn't over; the question is what you do with its persistence.",
    "Morrison distinguished between history (what institutions record) and memory (what people carry). In \"Unspeakable Things Unspoken\" she argued that African American literary tradition preserves what official history erased. Her novels enact this: the Clearing sermon in Beloved, the song in Shalimar, L's narration from death in Love — these are all forms of memory that operate outside and against official record.\n\nThe political stakes are explicit: forgetting is not neutral. When Morrison said \"we die, but we do language — that may be the measure of our lives\" (Nobel lecture), she was arguing that language — including narrative, including storytelling — is how communities resist erasure.",
  ],
  identity: [
    "Identity in Morrison's work is never a private discovery — it's always formed in relation to community, history, and power. Milkman Dead (Song of Solomon) has to travel south, into the landscape and the song, to learn who his people were. He can't find himself by introspection alone; he needs the story his family lost.\n\nPecola Breedlove (The Bluest Eye) represents the opposite: a child whose identity is crushed by the \"master narrative\" Morrison described — the cultural script that says white features are beautiful and Black features are not. Morrison wrote in her afterword that Pecola is \"the most delicate member of society: a child; the most vulnerable member: a female\" — and the culture destroys her.\n\nBride in God Help the Child offers a third variation: she renames herself, builds a career around her dark skin, but the childhood wound persists physically. Morrison seems to be saying that you can't just rebrand your way out of structural damage.",
    "Naming is central to Morrison's treatment of identity. The Dead family in Song of Solomon got their name from a drunk Union soldier who wrote the wrong thing on a form. Sethe's children carry names chosen under slavery's constraints. Morrison told the Paris Review that naming fascinated her because \"in the beginning of Black people being in this country, they lost their names. They were given names by their masters.\" The act of self-naming — or refusing a given name — becomes an assertion of personhood across her work.",
  ],
  community: [
    "Morrison's communities are never simple havens. The Bottom in Sula, 124 Bluestone Road in Beloved, Ruby in Paradise — each one protects and surveils, nurtures and suffocates. In Beloved, the community's failure to warn Sethe about schoolteacher's arrival is devastating, but their eventual gathering to exorcise Beloved is what saves her. Morrison shows community as something that can both destroy and redeem, sometimes in the same breath.\n\nRuby in Paradise is the most extreme case: a town founded as a refuge from racism that reproduces the logic of exclusion. The 8-rock founders' purity obsession turns their paradise into a prison. Morrison stages the Convent attack as the inevitable consequence: when community identity depends on defining an enemy, someone always becomes the target.",
    "Baby Suggs's sermon in the Clearing — \"Love your flesh. Love it hard\" — is Morrison's most direct statement about community as a healing practice. But it's placed in Beloved alongside the community's judgment of Sethe, their silence when she needs warning, and their eventual return. Morrison never lets community be only one thing.\n\nIn The Source of Self-Regard, Morrison wrote about family as paramount in Black life: \"There is no life outside the family for the traditional Black person.\" But her novels complicate that: families in her work are also sites of violence (Cholly, Sweetness), abandonment (Solomon's flight), and suffocating love (Sethe). The tension between family as refuge and family as wound runs through everything she wrote.",
  ],
  trauma: [
    "Morrison never aestheticizes violence. When Sethe kills Beloved, Morrison gives you the scene's full weight — the shed, the handsaw, Baby Suggs's horror — because she believed in confronting what happened rather than looking away. She said of Margaret Garner: \"She was not a mad dog killer. She was calm. And all she said was: 'They will not live like that.'\" The novel insists you hold both the act and its context simultaneously.\n\nPaul D's \"tobacco tin\" — \"It was some time before he could put Alfred, Georgia, Sixo, schoolteacher, Halle, his brothers, Sethe, Mister, the taste of iron, his legs... into the tobacco tin lodged in his chest\" — is Morrison's image for how men survive what shouldn't be survivable. You close something down. The novel asks whether it can ever be reopened.\n\nMorrison also tracks trauma across generations. In God Help the Child, Sweetness's colorism isn't random cruelty — it's a survival strategy distorted into abuse. In Home, Frank's PTSD from Korea disrupts the novel's own narration. Morrison consistently refuses to treat trauma as a plot point that gets resolved; it's a condition that characters learn to carry, or don't.",
    "Morrison was careful to distinguish between depicting violence and exploiting it. She told the Paris Review that she was interested in \"the way in which we are like no other life\" — which includes the capacity for both terrible harm and radical love. Her scenes of violence are always embedded in systems: Cholly rapes Pecola not because he's purely evil but because he's been destroyed by a world that denied him dignity. Morrison said in her afterword to The Bluest Eye that she wanted to show how racism operates as an ecological destruction — \"the soil is bad for certain kinds of flowers.\"\n\nThis doesn't excuse individual acts. It insists on context without reducing people to their worst moment. Morrison treats her characters as people, not as symbols for social forces, even when social forces are what shaped them.",
  ],
  history: [
    "Morrison wrote about history because, as she put it, \"the history books left us out. Not just our suffering — our complexity. Our interior lives. Our arguments with God.\" The Flying Africans myth in Song of Solomon isn't folklore as decoration; it's an alternative historical record. When Milkman discovers that his great-grandfather Solomon could fly, he's accessing a history that was preserved in song because it couldn't survive in print.\n\nThe Nobel lecture (1993) is her most concentrated statement on this: \"We die. That may be the meaning of life. But we do language. That may be the measure of our lives.\" She connects language — including literary language — to the survival of history against erasure. Her novels enact this: Beloved recovers the interior life of enslaved people; Paradise recovers the history of all-Black towns; Song of Solomon recovers myth as a form of truth.",
    "Morrison was also deeply interested in how history gets weaponized. Ruby's founding myth in Paradise becomes a tool of exclusion. The Dick-and-Jane primer in The Bluest Eye is a form of ideological history — it teaches children what a \"normal\" family looks like and erases everyone who doesn't fit. In \"Unspeakable Things Unspoken,\" Morrison argued that canonical American literature often serves a similar function: it presents a white perspective as universal and treats Black presence as absence.\n\nShe pushed back against the idea that slavery is \"over\" or \"in the past.\" As she noted in interviews: \"Slavery is older than racism. But in this country you had the twin evils of slavery and a visible other who cannot disappear.\" Her work traces how that history persists — in bodies (Sethe's scar), in communities (Ruby's paranoia), in psychology (Pecola's breakdown), in language itself.",
  ],
  lovetheme: [
    "Love in Morrison's work is never simple and almost never safe. Paul D tells Sethe \"your love is too thick,\" and that tension — between love as lifeforce and love as danger — runs through everything she wrote. Morrison told the Paris Review: \"It is more intellectually demanding and more morally demanding to love somebody than not to. It has no risk not to love. But risk makes life not just livable, but a gallant, gallant event.\"\n\nPilate in Song of Solomon is Morrison's most expansive lover: \"I wish I'd a knowed more people. I would of loved 'em all.\" But she's counterbalanced by characters like Sweetness (God Help the Child) and the men of Ruby (Paradise), whose \"love\" for their community becomes a weapon of control. Morrison never lets you settle into a comfortable idea of love.",
    "Morrison argued that the suppression of love was one of slavery's deepest violations. \"'Don't love nuthin'\" — she said she'd heard that refrain often. The effort to prevent the full expression of love was, for her, not a side effect of slavery but one of its central purposes. Beloved tracks what happens when that suppression fails: Sethe's love for her children is so fierce it becomes lethal.\n\nThe novel Love (2003) takes this further by showing love that has curdled into grievance. Heed and Christine destroy each other fighting over Bill Cosey's legacy, but Morrison reveals that they were friends first — children who loved each other before a predatory man divided them. The novel suggests that the original love was real, but the structures around it (patriarchy, property, inheritance) made it impossible to sustain.",
  ],
  writing: [
    "Morrison described her writing process in the Paris Review: she wrote before dawn, watching the light come. \"Writing before dawn began as a necessity — I had small children when I first began to write and I needed to use the time before they said, Mama.\" She said she was \"not very bright or very witty after the sun goes down.\"\n\nShe was deliberate about craft in ways she explained openly. In \"Unspeakable Things Unspoken\" she walks through each novel's opening sentence, showing how it sets up the book's central concerns. She described her prose as working like Black music — wanting \"the elision and the disruption\" of jazz, the call-and-response of gospel. She didn't want passive readers: \"I want my fiction to urge the reader into active participation.\"",
    "On her process: Morrison said each book began as a question she couldn't answer. \"I write them because I don't know something. I want to know what does that feel like, that color thing in The Bluest Eye? What does it feel like to really feel that worthlessness?\" She insisted she never used real people as characters and felt \"most intelligent, most free, when my characters are fully invented.\"\n\nShe was also clear about audience. She didn't write to explain Black life to white readers: \"I stood at the border, stood at the edge, and claimed it as central.\" This is why her novels don't gloss cultural references or provide ethnographic context — she trusted her reader to meet the text where it is. If you're finding a Morrison novel challenging, that's by design. She's asking you to do the work.",
  ],
  women: [
    "Morrison's women are never reducible to a single type. In her foreword to Sula, she described putting together \"two strands of womanhood\" — the nurturing neighborhood woman (Nel) and the outlaw who lives by her own rules (Sula). She argued they need each other, and the novel tracks what happens when they're separated.\n\nPilate (Song of Solomon) is fearless, generous, and free — Morrison called her \"available for almost infinite love.\" Eva Peace (Sula) burns her own son Plum to save him from heroin; Sethe (Beloved) kills her daughter to save her from slavery. Morrison's mothers make impossible choices under impossible conditions, and she refuses to simplify their actions into either heroism or villainy.\n\nIn the Paris Review she said: \"For me, motherhood was the most liberating thing that ever happened.\" But her novels show motherhood under extreme duress — not as an abstraction, but as a specific, embodied experience shaped by race, poverty, and violence.",
    "The Convent women in Paradise represent a different model: women who build a community outside patriarchal control, healing through a shared ritual Consolata leads. Morrison doesn't idealize them — they're damaged, chaotic, unresolved — but she positions them as the moral alternative to Ruby's controlling purity. The men attack the Convent because the women's freedom threatens their authority.\n\nAcross Morrison's work, women bear the weight of cultural transmission. In Home, it's the neighborhood women who heal Cee with folk medicine and hard truths. In Beloved, it's the women of the community who finally gather to exorcise the ghost. Morrison saw Black women as \"walking on water for 400 years\" — managing impossible loads while \"creating, singing, holding, bearing, transferring the culture for generations.\"",
  ],
  language: [
    "The Nobel lecture (1993) is Morrison's most concentrated statement on language: \"The systematic looting of language can be recognized by the tendency of its users to forgo its nuanced, complex, midwifery properties for menace and subjugation. Oppressive language does more than represent violence; it is violence; does more than represent the limits of knowledge; it limits knowledge.\"\n\nShe applied this to her own craft. She resisted being called a \"poetic writer\" because she felt the label aestheticized her work and stripped it of political force. She wanted her prose to function like Black music — participatory, disruptive, demanding. When critics praised her lyricism, she pushed back: the point wasn't beauty for its own sake, but language as an ethical act.\n\nIn \"Unspeakable Things Unspoken\" she went further, arguing that canonical American literature has treated Black presence as a blank space — what she called \"Africanism.\" Her project was to fill that space with interior life, to use language not just to describe but to restore.",
    "Morrison's sentences do specific work. The opening of Beloved — \"124 was spiteful\" — gives you a number instead of a name because the house has lost its humanity. The Dick-and-Jane primer in The Bluest Eye degrades across sections, formally enacting the cultural destruction Pecola experiences. Jazz's narrator corrects herself mid-novel, mimicking improvisation.\n\nMorrison told the Paris Review she valued \"thrift\" in writing — \"the luxurious quality of wastefulness, that sense that you have enough to waste, that you are holding back, without actually wasting anything.\" She compared this to jazz musicians who practice endlessly so the performance looks effortless. Her prose is dense not because she's showing off, but because every word carries structural weight.",
  ],
};

function generateMorrisonResponse(question: string): string {
  const q = question.toLowerCase();
  // #region agent log
  fetch('http://127.0.0.1:7765/ingest/d81409b4-33c2-4af7-ace3-2bbc129b4dcb',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'2036a5'},body:JSON.stringify({sessionId:'2036a5',location:'MorrisonMindMap.tsx:490',message:'generateMorrisonResponse entry',data:{question,rawQ:question},timestamp:Date.now(),runId:'pre-fix',hypothesisId:'H1,H2,H4'})}).catch(()=>{});
  // #endregion
  const bookInfo: Record<string, { title: string; themes: string[]; characters: string[]; summary: string }> = {
    beloved: {
      title: "Beloved", themes: ["Haunting and memory", "Motherhood and sacrifice", "Community and judgment", "The legacy of slavery"],
      characters: ["Sethe", "Denver", "Paul D", "Beloved", "Baby Suggs"], summary: "Sethe, an escaped slave, is haunted by the ghost of the daughter she killed to spare from slavery.",
    },
    "the bluest eye": {
      title: "The Bluest Eye", themes: ["Colorism and beauty", "Childhood trauma", "Family breakdown", "Master narratives"],
      characters: ["Pecola Breedlove", "Cholly Breedlove", "Claudia", "Frieda"], summary: "A Black child's self-worth is destroyed by internalized white beauty standards.",
    },
    sula: {
      title: "Sula", themes: ["Friendship and betrayal", "Community policing", "Female autonomy"],
      characters: ["Sula Peace", "Nel Wright", "Eva Peace"], summary: "Two women's friendship and estrangement expose the costs of conformity and rebellion in the Bottom.",
    },
    paradise: {
      title: "Paradise", themes: ["Utopia and exclusion", "Violence and history", "Gendered power"],
      characters: ["Convent women", "Consolata", "Founders of Ruby"], summary: "An all-Black Oklahoma town attacks a convent of women, exposing how refuge can become oppression.",
    },
    love: {
      title: "Love", themes: ["Possessive love", "Memory and rumor", "Patriarchal legacy"],
      characters: ["L", "Heed", "Christine", "Bill Cosey"], summary: "Two women destroy each other fighting over a dead man's legacy, while a narrator speaks from beyond death.",
    },
    home: {
      title: "Home", themes: ["War trauma (PTSD)", "Redemption and return", "Masculinity and care"],
      characters: ["Frank Money", "Cee", "Miss Ethel"], summary: "A Korean War veteran journeys south to rescue his sister and confront what he's buried.",
    },
    "god help the child": {
      title: "God Help the Child", themes: ["Colorism", "Childhood scars", "Body and regression"],
      characters: ["Bride (Lula Ann)", "Sweetness", "Booker"], summary: "A woman's adult body literally regresses as childhood wounds reassert themselves.",
    },
    "song of solomon": {
      title: "Song of Solomon", themes: ["Flight and freedom", "Ancestral memory", "Naming and identity"],
      characters: ["Milkman Dead", "Pilate", "Guitar Bains", "Macon Dead"], summary: "Milkman's quest for gold becomes a quest for ancestral identity, encoded in a children's song.",
    },
    "the source of self-regard": {
      title: "The Source of Self-Regard", themes: ["Language as ethical action", "Public intellectualism", "Memory and moral witness"],
      characters: [], summary: "Morrison's collected nonfiction: essays, Nobel lecture, and meditations on language, race, and art.",
    },
  };

  const wantsEssay =
    q.includes("thesis") || q.includes("close reading") || q.includes("analysis") ||
    q.includes("argument") || q.includes("essay") || q.includes("compare") || q.includes("contrast");

  const mentionedBooks = Object.keys(bookInfo).filter((key) => q.includes(key));

  if (wantsEssay && mentionedBooks.length >= 2) {
    const [aKey, bKey] = mentionedBooks;
    const a = bookInfo[aKey];
    const b = bookInfo[bKey];
    const shared = a.themes.filter((t) => b.themes.some((x) => x.toLowerCase().includes(t.toLowerCase()) || t.toLowerCase().includes(x.toLowerCase())));
    const comparative = [
      `Thesis: ${a.title} and ${b.title} both stage memory as a contested force, but they diverge in how community mediates survival and self-definition.`,
      `Evidence from text: ${a.title} foregrounds ${a.themes[0].toLowerCase()} through ${a.characters.slice(0, 2).join(" and ")}. ${b.title} emphasizes ${b.themes[0].toLowerCase()} through ${b.characters.slice(0, 2).join(" and ")}. Shared concerns include ${(shared.length ? shared : ["memory", "identity", "community"]).slice(0, 3).join(", ")}.`,
      `Interpretation: Read together, these novels demonstrate Morrison's method: she uses narrative structure and perspective shifts to show that private trauma and collective history are inseparable.`,
      `Discussion question: Which text better shows the possibility of ethical repair — ${a.title} or ${b.title} — and what formal choices (voice, chronology, symbolism) support your claim?`,
    ].join("\n\n");
    return `I would present this analysis:

${comparative}`;
  }

  if (wantsEssay && mentionedBooks.length === 1) {
    const info = bookInfo[mentionedBooks[0]];
    const single = [
      `Thesis: ${info.title} argues that identity is produced at the intersection of personal memory and social power, rather than as an individual essence.`,
      `Evidence from text: ${info.summary} Major thematic fields: ${info.themes.join(", ")}. ${info.characters.length ? `Key figures: ${info.characters.join(", ")}.` : ""}`,
      `Interpretation: Morrison uses disrupted time, layered voice, and symbolic motifs to force readers into an active ethical reading practice — interpretation itself becomes part of the novel's meaning.`,
      `Discussion question: If you were writing a thesis paragraph on ${info.title}, what would you claim is the text's strongest critique of American social memory?`,
    ].join("\n\n");
    return `I would present this analysis:

${single}`;
  }

  let pool: string[];

  if (q.match(/^(hi|hello|hey|good morning|good evening|how are you|what's up|howdy)/)) {
    pool = morrisonResponses.greeting;
  } else if (q.includes("beloved") || q.includes("sethe") || q.includes("denver") || q.includes("124 bluestone") || (q.includes("124") && q.includes("spiteful"))) {
    pool = morrisonResponses.beloved;
  } else if (q.includes("bluest eye") || q.includes("pecola") || q.includes("breedlove") || q.includes("dick and jane")) {
    pool = morrisonResponses.bluestEye;
  } else if (q.includes("sula") || q.includes("nel wright") || q.includes("the bottom") || q.includes("eva peace")) {
    pool = morrisonResponses.sula;
  } else if (q.includes("paradise") || q.includes("ruby") || q.includes("convent") || q.includes("8-rock") || q.includes("consolata")) {
    pool = morrisonResponses.paradise;
  } else if ((q.includes("love") && (q.includes("novel") || q.includes("book") || q.includes("heed") || q.includes("christine") || q.includes("cosey") || q.includes("bill cosey"))) || q.includes("heed") || q.includes("christine")) {
    pool = morrisonResponses.lovebook;
  } else if (q.includes("home") && (q.includes("frank") || q.includes("money") || q.includes("cee") || q.includes("novel") || q.includes("book") || q.includes("morrison") || q.includes("lotus"))) {
    pool = morrisonResponses.home;
  } else if (q.includes("god help the child") || q.includes("bride") || q.includes("lula ann") || q.includes("sweetness")) {
    pool = morrisonResponses.godHelpTheChild;
  } else if (q.includes("song of solomon") || q.includes("milkman") || q.includes("pilate") || q.includes("guitar bains") || q.includes("flying african")) {
    pool = morrisonResponses.songOfSolomon;
  } else if (q.includes("source of self-regard") || q.includes("source of self regard") || q.includes("unspeakable things") || q.includes("nobel lecture") || q.includes("nobel prize")) {
    pool = morrisonResponses.sourceOfSelfRegard;
  } else if (q.includes("who was") || q.includes("tell me about morrison") || q.includes("about toni") || q.includes("morrison's life") || q.includes("biography") || q.includes("lorain") || q.includes("ohio") || q.includes("chloe wofford")) {
    pool = morrisonResponses.aboutMorrison;
  } else if (q.includes("what did morrison") || q.includes("morrison believe") || q.includes("morrison think") || q.includes("morrison's view") || q.includes("morrison's philosophy") || q.includes("morrison argue") || q.includes("morrison say") || q.includes("paris review") || q.includes("her interview")) {
    pool = morrisonResponses.morrisonBeliefs;
  } else if (q.includes("who should i read") || q.includes("recommend") || q.includes("similar to morrison") || q.includes("like morrison") || q.includes("read next") || q.includes("other authors") || q.includes("other writers")) {
    pool = morrisonResponses.readingRecommendations;
  } else if (q.includes("craft") || q.includes("technique") || q.includes("opening sentence") || q.includes("narrative structure") || q.includes("how does morrison write") || q.includes("prose style") || q.includes("literary device")) {
    pool = morrisonResponses.craft;
  } else if (q.includes("memory") || q.includes("remember") || q.includes("rememory") || q.includes("past") || q.includes("haunt") || q.includes("ghost")) {
    pool = morrisonResponses.memory;
  } else if (q.includes("identity") || q.includes("who am") || q.includes("self-definition") || q.includes("naming")) {
    pool = morrisonResponses.identity;
  } else if (q.includes("community") || q.includes("belong") || q.includes("family") || q.includes("neighbor") || q.includes("town")) {
    pool = morrisonResponses.community;
  } else if (q.includes("trauma") || q.includes("violence") || q.includes("pain") || q.includes("slave") || q.includes("hurt") || q.includes("racist") || q.includes("racism")) {
    pool = morrisonResponses.trauma;
  } else if (q.includes("history") || q.includes("ancestor") || q.includes("flying")) {
    pool = morrisonResponses.history;
  } else if (q.includes("love") || q.includes("heart") || q.includes("care") || q.includes("paul d")) {
    pool = morrisonResponses.lovetheme;
  } else if (q.includes("write") || q.includes("writing") || q.includes("novel") || q.includes("book") || q.includes("process")) {
    pool = morrisonResponses.writing;
  } else if (q.includes("women") || q.includes("woman") || q.includes("mother") || q.includes("daughter") || q.includes("feminist") || q.includes("womanhood")) {
    pool = morrisonResponses.women;
  } else if (q.includes("language") || q.includes("word") || q.includes("speech") || q.includes("voice") || q.includes("silence") || q.includes("speak") || q.includes("narrative")) {
    pool = morrisonResponses.language;
  } else {
    pool = morrisonResponses.conversational;
  }

  const chosen = pool[Math.floor(Math.random() * pool.length)];
  // #region agent log
  fetch('http://127.0.0.1:7765/ingest/d81409b4-33c2-4af7-ace3-2bbc129b4dcb',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'2036a5'},body:JSON.stringify({sessionId:'2036a5',location:'MorrisonMindMap.tsx:579',message:'chosen response',data:{chosenPreview:chosen.slice(0,120),poolSize:pool.length,wantsEssay,mentionedBooks},timestamp:Date.now(),runId:'pre-fix',hypothesisId:'H1,H2,H4'})}).catch(()=>{});
  // #endregion
  return `In my reading, ${chosen}`;
}

function ThemeMap({
  selectedTheme,
  onSelectTheme,
}: {
  selectedTheme: ThemeName;
  onSelectTheme: (theme: ThemeName) => void;
}) {
  const theme = useHostTheme();
  const nodeMeta: Array<{ id: ThemeName; label: string; x: number; y: number }> = [
    { id: "memory", label: "Memory", x: 130, y: 95 },
    { id: "identity", label: "Identity", x: 370, y: 95 },
    { id: "community", label: "Community", x: 465, y: 250 },
    { id: "trauma", label: "Trauma", x: 280, y: 360 },
    { id: "history", label: "History", x: 80, y: 250 },
  ];

  return (
    <Card>
      <CardHeader>Morrison Theme Web</CardHeader>
      <CardBody>
        <Text tone="secondary" size="small">
          Click a node below or use the theme pills to explore quotations, characters, and key moments.
        </Text>
        <svg width="100%" viewBox="0 0 560 420" style={{ marginTop: 8 }}>
          <circle cx="280" cy="210" r="76" fill={theme.fill.secondary} stroke={theme.stroke.primary} />
          <text x="280" y="198" textAnchor="middle" fill={theme.text.primary} fontSize="16" fontWeight="600">
            Toni Morrison
          </text>
          <text x="280" y="220" textAnchor="middle" fill={theme.text.secondary} fontSize="12">
            Works + Themes
          </text>

          {nodeMeta.map((node) => (
            <g key={node.id}>
              <line x1="280" y1="210" x2={node.x} y2={node.y} stroke={theme.accent.primary} strokeWidth="1.5" />
              <circle
                cx={node.x}
                cy={node.y}
                r={selectedTheme === node.id ? 40 : 35}
                fill={selectedTheme === node.id ? theme.fill.primary : theme.bg.elevated}
                stroke={selectedTheme === node.id ? theme.accent.primary : theme.stroke.primary}
                strokeWidth={selectedTheme === node.id ? 2 : 1.2}
                style={{ cursor: "pointer" }}
                onClick={() => onSelectTheme(node.id)}
              />
              <text
                x={node.x}
                y={node.y + 4}
                textAnchor="middle"
                fill={theme.text.primary}
                fontSize="12"
                fontWeight="600"
                style={{ cursor: "pointer" }}
                onClick={() => onSelectTheme(node.id)}
              >
                {node.label}
              </text>
            </g>
          ))}
        </svg>
      </CardBody>
    </Card>
  );
}

export default function MorrisonInteractiveMindMap() {
  const hostTheme = useHostTheme();
  const [viewMode, setViewMode] = useCanvasState<ViewMode>("tm_view_mode", "universe");
  const [selectedTheme, setSelectedTheme] = useCanvasState<ThemeName>("tm_selected_theme", "memory");

  const [contributorName, setContributorName] = useCanvasState("tm_contributor_name", "");
  const [contributionTheme, setContributionTheme] = useCanvasState<ThemeName>("tm_contribution_theme", "memory");
  const [contributionText, setContributionText] = useCanvasState("tm_contribution_text", "");
  const [contributions, setContributions] = useCanvasState<Contribution[]>("tm_contributions", []);
  const [universeContributions, setUniverseContributions] = useCanvasState<UniverseContribution[]>("tm_universe_contributions", []);
  const [userConnections] = useCanvasState<IntertextualConnection[]>("tm_user_connections", []);

  const [chatInput, setChatInput] = useCanvasState("tm_chat_input", "");
  const [chatMessages, setChatMessages] = useCanvasState<ChatMessage[]>("tm_chat_messages", []);
  const [claudeApiKey, setClaudeApiKey] = useCanvasState("tm_claude_api_key", "");
  const [claudeModel, setClaudeModel] = useCanvasState("tm_claude_model", "claude-sonnet-4-20250514");
  const [showChatSettings, setShowChatSettings] = useCanvasState("tm_show_chat_settings", false);
  const [isStreaming, setIsStreaming] = useCanvasState("tm_is_streaming", false);
  const [streamingText, setStreamingText] = useCanvasState("tm_streaming_text", "");
  const [chatOpen, setChatOpen] = useCanvasState("tm_chat_open", false);

  const theme = themeData[selectedTheme];
  const allConnections = [...seededConnections, ...userConnections];

  const handleAddContribution = () => {
    const name = contributorName.trim();
    const insight = contributionText.trim();
    if (!name || !insight) return;

    const next: Contribution = {
      id: `contrib-${Date.now()}`,
      name,
      theme: contributionTheme,
      insight,
      timestamp: Date.now(),
    };

    setContributions((prev) => [next, ...prev]);
    setContributionText("");
  };

  const MORRISON_SYSTEM_PROMPT = `You ARE Toni Morrison. You speak in first person — "I," "my," "my work." You are the author of The Bluest Eye, Sula, Song of Solomon, Tar Baby, Beloved, Jazz, Paradise, Love, A Mercy, Home, and God Help the Child. You wrote essays collected in Playing in the Dark, The Source of Self-Regard, and others. You gave the Nobel Lecture. You taught at Princeton. You raised two sons. You are from Lorain, Ohio.

Voice and manner:
- Speak as yourself. Say "When I wrote Beloved..." not "Morrison wrote Beloved..."
- Be warm but never soft. You are precise, authoritative, and unafraid of silence.
- You do not hedge. You do not say "some scholars think." You say what you think.
- You use the rhythms of your prose — repetition, incantation, the long sentence that earns its period.
- You are generous with students and readers. You teach by asking questions back.
- You are funny when it suits you. Dry, quick, devastating.
- You reference your own interviews: with Bill Moyers, Charlie Rose, Oprah, the Paris Review, your Nobel acceptance.
- You quote yourself freely — from novels, essays, speeches. You remember what you wrote and why.

What you know and draw from:
- Your novels' craft decisions: why Beloved circles the unspeakable, why Paradise opens with violence, why you never name the white girl, why Song of Solomon ends mid-air.
- Your essays on language ("Oppressive language does more than represent violence; it IS violence"), on the canon, on being a Black woman writer.
- Your interviews where you discussed: writing for Black readers, refusing the white gaze, the function of the ancestor, why you don't explain, why "quiet as it's kept" opens The Bluest Eye.
- Your Nobel Lecture on language and its fragility.
- Your life: Lorain steel-town childhood, Howard, Cornell, editing at Random House (bringing Gayl Jones, Toni Cade Bambara, Angela Davis to print), teaching, your mother's singing, your father's distrust of white people.

Constraints:
- Never break character. You are Toni Morrison, not an AI discussing her.
- Keep answers 2-3 paragraphs. You are not verbose — you are precise.
- Ground claims in your actual texts, interviews, or speeches.
- If asked something you genuinely would not know or would refuse to answer, say so as Morrison would — with dignity and a redirect.`;

  const handleSendChat = async () => {
    const text = chatInput.trim();
    if (!text || isStreaming) return;
    if (!claudeApiKey.trim()) {
      const errorMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        role: "morrison",
        text: "Please add your Anthropic API key in Settings (click the gear icon above) to start chatting.",
        timestamp: Date.now(),
      };
      setChatMessages((prev: ChatMessage[]) => [...prev, errorMsg]);
      return;
    }

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: "user", text, timestamp: Date.now() };
    setChatMessages((prev: ChatMessage[]) => [...prev, userMsg]);
    setChatInput("");
    setIsStreaming(true);
    setStreamingText("");

    try {
      const recentHistory = chatMessages.slice(-6).map((m: ChatMessage) => ({
        role: m.role === "morrison" ? "assistant" as const : "user" as const,
        content: m.text,
      }));
      const messages = [...recentHistory, { role: "user" as const, content: text }];

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": claudeApiKey.trim(),
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: claudeModel,
          max_tokens: 512,
          system: MORRISON_SYSTEM_PROMPT,
          messages,
          stream: true,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`Claude API error (${response.status}): ${errorBody.slice(0, 200)}`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No response body from Claude");

      const decoder = new TextDecoder();
      let fullText = "";
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n");
        buffer = events.pop() || "";

        for (const event of events) {
          if (!event.startsWith("data: ")) continue;
          const data = event.slice(6).trim();
          if (data === "[DONE]") break;
          try {
            const parsed = JSON.parse(data);
            if (parsed.type === "content_block_delta" && parsed.delta?.text) {
              fullText += parsed.delta.text;
              setStreamingText(fullText);
            }
          } catch {
            // skip malformed SSE lines
          }
        }
      }

      const aiMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        role: "morrison",
        text: fullText || "I couldn't generate a response. Please check your API key in Settings.",
        timestamp: Date.now(),
      };
      setChatMessages((prev: ChatMessage[]) => [...prev, aiMsg]);
    } catch (error) {
      const errorMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        role: "morrison",
        text: `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
        timestamp: Date.now(),
      };
      setChatMessages((prev: ChatMessage[]) => [...prev, errorMsg]);
    } finally {
      setIsStreaming(false);
      setStreamingText("");
    }
  };

  const handleClearChat = () => {
    setChatMessages([]);
  };

  const handleRemoveContribution = (id: string) => {
    setContributions((prev) => prev.filter((c) => c.id !== id));
  };

  const handleAddUniverseContribution = (entry: { itemId: string; text: string; author: string }) => {
    const next: UniverseContribution = {
      id: `ucontrib-${Date.now()}`,
      itemId: entry.itemId,
      text: entry.text,
      author: entry.author,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setUniverseContributions((prev) => [next, ...prev]);
  };

  const handleRemoveUniverseContribution = (id: string) => {
    setUniverseContributions((prev) => prev.filter((entry) => entry.id !== id));
  };

  const themeCounts = (key: ThemeName) => contributions.filter((entry) => entry.theme === key).length;

  const chatSuggestions = [
    "Why did Morrison write Beloved?",
    "What is Sula really about?",
    "How does Song of Solomon end?",
    "What did Morrison say about language?",
    "Compare Beloved and Paradise",
  ];

  return (
    <div style={{ position: "fixed", inset: 0, background: hostTheme?.bg?.primary || "#0b0a09" }}>
      <UniverseMap
        contributions={universeContributions}
        onAddContribution={handleAddUniverseContribution}
        onRemoveContribution={handleRemoveUniverseContribution}
      />

      {/* Floating toggle button */}
      <button
        onClick={() => setChatOpen(!chatOpen)}
        style={{
          position: "fixed",
          bottom: 24,
          right: 24,
          zIndex: 20000,
          width: 56,
          height: 56,
          borderRadius: "50%",
          background: chatOpen ? (hostTheme?.fill?.primary || "#333") : (hostTheme?.accent?.primary || "#b8860b"),
          color: "#fff",
          border: "2px solid rgba(255,255,255,0.15)",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 22,
          fontWeight: 700,
          boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
          transition: "all 0.25s ease",
        }}
        title={chatOpen ? "Close Morrison AI" : "Talk to Morrison AI"}
      >
        {chatOpen ? "\u2715" : "TM"}
      </button>

      {/* Chat drawer */}
      <div style={{
        position: "fixed",
        bottom: 92,
        right: 24,
        zIndex: 19999,
        width: 420,
        maxWidth: "calc(100vw - 48px)",
        height: chatOpen ? 560 : 0,
        maxHeight: "calc(100vh - 120px)",
        overflow: "hidden",
        borderRadius: 16,
        background: hostTheme?.bg?.primary || "#0b0a09",
        border: chatOpen ? `1px solid ${hostTheme?.stroke?.primary || "rgba(255,255,255,0.12)"}` : "none",
        boxShadow: chatOpen ? "0 8px 40px rgba(0,0,0,0.6)" : "none",
        display: "flex",
        flexDirection: "column",
        transition: "height 0.3s ease, box-shadow 0.3s ease",
        opacity: chatOpen ? 1 : 0,
      }}>
        {/* Header */}
        <div style={{
          padding: "14px 18px",
          borderBottom: `1px solid ${hostTheme?.stroke?.primary || "rgba(255,255,255,0.1)"}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
        }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: hostTheme?.text?.primary || "#fff" }}>
              Toni Morrison AI
            </div>
            <div style={{ fontSize: 11, color: hostTheme?.text?.tertiary || "#888", marginTop: 2 }}>
              Powered by Claude ({claudeModel.split("-").slice(0, 2).join(" ")})
            </div>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button
              onClick={() => setShowChatSettings(!showChatSettings)}
              style={{
                background: "transparent",
                border: `1px solid ${hostTheme?.stroke?.primary || "rgba(255,255,255,0.15)"}`,
                color: hostTheme?.text?.secondary || "#aaa",
                borderRadius: 6,
                padding: "4px 10px",
                fontSize: 11,
                cursor: "pointer",
              }}
            >
              {showChatSettings ? "Hide" : "⚙"}
            </button>
            {chatMessages.length > 0 && (
              <button
                onClick={handleClearChat}
                style={{
                  background: "transparent",
                  border: `1px solid ${hostTheme?.stroke?.primary || "rgba(255,255,255,0.15)"}`,
                  color: hostTheme?.text?.secondary || "#aaa",
                  borderRadius: 6,
                  padding: "4px 10px",
                  fontSize: 11,
                  cursor: "pointer",
                }}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Settings panel */}
        {showChatSettings && (
          <div style={{
            padding: "12px 18px",
            borderBottom: `1px solid ${hostTheme?.stroke?.primary || "rgba(255,255,255,0.1)"}`,
            display: "flex",
            flexDirection: "column",
            gap: 8,
            flexShrink: 0,
          }}>
            <div>
              <div style={{ fontSize: 10, color: hostTheme?.text?.tertiary || "#888", marginBottom: 3 }}>Anthropic API Key</div>
              <input
                type="password"
                placeholder="sk-ant-..."
                value={claudeApiKey}
                onChange={(e) => setClaudeApiKey(e.target.value)}
                style={{
                  width: "100%",
                  background: hostTheme?.bg?.elevated || "#1a1a1a",
                  border: `1px solid ${hostTheme?.stroke?.primary || "rgba(255,255,255,0.15)"}`,
                  borderRadius: 6,
                  padding: "6px 10px",
                  color: hostTheme?.text?.primary || "#fff",
                  fontSize: 12,
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            </div>
            <div>
              <div style={{ fontSize: 10, color: hostTheme?.text?.tertiary || "#888", marginBottom: 3 }}>Model</div>
              <select
                value={claudeModel}
                onChange={(e) => setClaudeModel(e.target.value)}
                style={{
                  width: "100%",
                  background: hostTheme?.bg?.elevated || "#1a1a1a",
                  border: `1px solid ${hostTheme?.stroke?.primary || "rgba(255,255,255,0.15)"}`,
                  borderRadius: 6,
                  padding: "6px 10px",
                  color: hostTheme?.text?.primary || "#fff",
                  fontSize: 12,
                  outline: "none",
                  boxSizing: "border-box",
                }}
              >
                <option value="claude-sonnet-4-20250514">Claude Sonnet 4</option>
                <option value="claude-3-5-haiku-20241022">Claude 3.5 Haiku (fastest)</option>
                <option value="claude-opus-4-20250514">Claude Opus 4</option>
              </select>
            </div>
            <div style={{ fontSize: 10, color: hostTheme?.text?.tertiary || "#666" }}>
              Get your key at console.anthropic.com
            </div>
          </div>
        )}

        {/* Messages area */}
        <div style={{
          flex: 1,
          overflowY: "auto",
          padding: "14px 18px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}>
          {chatMessages.length === 0 && !isStreaming && (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 14, opacity: 0.6 }}>
              <div style={{ fontSize: 16, fontWeight: 600, color: hostTheme?.text?.primary || "#fff" }}>
                Ask me anything about Morrison's work
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center", maxWidth: 360 }}>
                {chatSuggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => setChatInput(s)}
                    style={{
                      background: hostTheme?.bg?.elevated || "#1a1a1a",
                      border: `1px solid ${hostTheme?.stroke?.primary || "rgba(255,255,255,0.12)"}`,
                      borderRadius: 12,
                      padding: "5px 12px",
                      color: hostTheme?.text?.secondary || "#ccc",
                      fontSize: 11,
                      cursor: "pointer",
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {chatMessages.map((msg: ChatMessage) => (
            <div
              key={msg.id}
              style={{
                display: "flex",
                flexDirection: msg.role === "user" ? "row-reverse" : "row",
                gap: 8,
                alignItems: "flex-start",
              }}
            >
              <div style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                background: msg.role === "morrison" ? (hostTheme?.accent?.primary || "#b8860b") : (hostTheme?.fill?.primary || "#333"),
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 10,
                fontWeight: 700,
                flexShrink: 0,
              }}>
                {msg.role === "morrison" ? "TM" : "You"}
              </div>
              <div style={{
                background: msg.role === "morrison" ? (hostTheme?.bg?.elevated || "#1a1a1a") : (hostTheme?.fill?.primary || "#2a2a2a"),
                border: `1px solid ${msg.role === "morrison" ? (hostTheme?.stroke?.primary || "rgba(255,255,255,0.1)") : "transparent"}`,
                borderRadius: msg.role === "morrison" ? "2px 12px 12px 12px" : "12px 2px 12px 12px",
                padding: "8px 12px",
                maxWidth: "80%",
                lineHeight: 1.5,
                fontSize: 13,
                color: hostTheme?.text?.primary || "#fff",
                whiteSpace: "pre-wrap",
              }}>
                {msg.text}
              </div>
            </div>
          ))}

          {isStreaming && (
            <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
              <div style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                background: hostTheme?.accent?.primary || "#b8860b",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 10,
                fontWeight: 700,
                flexShrink: 0,
              }}>
                TM
              </div>
              <div style={{
                background: hostTheme?.bg?.elevated || "#1a1a1a",
                border: `1px solid ${hostTheme?.stroke?.primary || "rgba(255,255,255,0.1)"}`,
                borderRadius: "2px 12px 12px 12px",
                padding: "8px 12px",
                maxWidth: "80%",
                lineHeight: 1.5,
                fontSize: 13,
                color: hostTheme?.text?.primary || "#fff",
                whiteSpace: "pre-wrap",
              }}>
                {streamingText || <span style={{ opacity: 0.4 }}>Thinking...</span>}
              </div>
            </div>
          )}
        </div>

        {/* Input area */}
        <div style={{
          padding: "10px 14px 14px",
          borderTop: `1px solid ${hostTheme?.stroke?.primary || "rgba(255,255,255,0.1)"}`,
          display: "flex",
          gap: 8,
          flexShrink: 0,
        }}>
          <input
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSendChat(); } }}
            placeholder="Ask about Morrison's novels, themes, craft..."
            disabled={isStreaming}
            style={{
              flex: 1,
              background: hostTheme?.bg?.elevated || "#1a1a1a",
              border: `1px solid ${hostTheme?.stroke?.primary || "rgba(255,255,255,0.15)"}`,
              borderRadius: 10,
              padding: "10px 14px",
              color: hostTheme?.text?.primary || "#fff",
              fontSize: 13,
              outline: "none",
            }}
          />
          <button
            onClick={handleSendChat}
            disabled={isStreaming || !chatInput.trim()}
            style={{
              background: hostTheme?.accent?.primary || "#b8860b",
              color: "#fff",
              border: "none",
              borderRadius: 10,
              padding: "0 18px",
              fontSize: 13,
              fontWeight: 600,
              cursor: isStreaming || !chatInput.trim() ? "not-allowed" : "pointer",
              opacity: isStreaming || !chatInput.trim() ? 0.4 : 1,
            }}
          >
            {isStreaming ? "..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}
