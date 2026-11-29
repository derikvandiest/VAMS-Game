/**
 * Mrs. Nayfeld's (Assistant Principal, Lower School) handout: "The CA ELD Standards at a Glance, Grade 5". Same layout
 * as Mr. Guerrero's grades 6–8 handout (handoutEld.ts), with grade 5 wording and examples. Every
 * Part I, II and III standard at the three proficiency levels, condensed so it fits in a few printed pages. Shown and
 * printed by handout.ts. Wording is shortened from the California English Language Development Standards (CDE, 2014),
 * and the handout says so and links to the full standards.
 */
const row = (num: string, name: string, e: string, x: string, b: string): string =>
  `<tr><th><span>${num}</span>${name}</th><td>${e}</td><td>${x}</td><td>${b}</td></tr>`;

const head = `<thead><tr><th>Standard</th><th class="e">Emerging<small>substantial support</small></th><th class="x">Expanding<small>moderate support</small></th><th class="b">Bridging<small>light support</small></th></tr></thead>`;

export const ELD5_STANDARDS_HANDOUT_HTML = `
<header class="ho-head">
  <div class="ho-kicker">Valor Academy · From Mrs. Nayfeld, Assistant Principal, Lower School</div>
  <h1>The CA ELD Standards at a Glance</h1>
  <p class="ho-sub">Grade 5 · Part I: what students do with language · Part II: how English works · Part III: foundational skills</p>
</header>

<div class="eg-key">
  <div><b>How to read it:</b> each standard grows across three proficiency levels. The <b>thinking stays rigorous</b> at every level; what changes is the <b>complexity of the language</b> and the <b>amount of support</b>.</div>
  <div><b>Integrated ELD:</b> every teacher uses these <b>in tandem with</b> content standards. <b>Designated ELD:</b> these are the focus.</div>
</div>

<h2 class="eg-part">Part I · Interacting in Meaningful Ways</h2>
<table class="eg-table">${head}<tbody>
<tr class="eg-mode"><td colspan="4">A. Collaborative · engaging in dialogue with others</td></tr>
${row("1", "Exchanging information and ideas", "Join conversations on familiar topics by asking and answering yes/no and <i>wh-</i> questions, using simple phrases.", "Contribute to discussions: take turns, ask relevant questions, affirm others, add information, paraphrase key ideas.", "…and add relevant <b>evidence</b>, build on others' responses, and give useful feedback.")}
${row("2", "Interacting via written English", "Collaborate on short joint writing projects (informational and literary), using technology where appropriate.", "Collaborate on increasingly complex joint writing projects.", "Collaborate on a variety of longer, more complex joint writing projects.")}
${row("3", "Supporting opinions and persuading others", "Negotiate and persuade using learned phrases (<i>I think…, Would you please repeat that?</i>).", "…give counterarguments with a variety of learned phrases (<i>That's a good idea. However…</i>).", "…give counterarguments in an appropriate register (<i>That's an interesting idea. However…</i>).")}
${row("4", "Adapting language choices", "Adjust language to the social setting (playground, classroom) and audience (peers, teacher).", "Adjust language to the purpose (persuading, entertaining), task and audience.", "Adjust language to the purpose, task (e.g., leading a discussion) and audience, including formal vs. informal registers.")}
<tr class="eg-mode"><td colspan="4">B. Interpretive · comprehending and analyzing written and spoken texts</td></tr>
${row("5", "Listening actively", "Listen to spoken texts and ask and answer basic questions, with prompting and substantial support.", "…ask and answer detailed questions, with occasional prompting and moderate support.", "…ask and answer detailed questions, with minimal prompting and light support.")}
${row("6", "Reading / viewing closely", "<b>a.</b> Explain ideas, processes and text relationships (compare/contrast, cause/effect) from close reading. <b>b.</b> Express inferences with frequent verbs (<i>shows that, based on</i>). <b>c.</b> Use word parts, context, references and visuals for unknown words.", "<b>a.</b> …with moderate support. <b>b.</b> …with a variety of verbs (<i>suggests that, leads to</i>). <b>c.</b> …for a growing number of words, including multiple-meaning words.", "<b>a.</b> …with light support. <b>b.</b> …with precise academic verbs (<i>indicates that, influences</i>). <b>c.</b> …for a wide range of words, including figurative language.")}
${row("7", "Evaluating language choices", "Explain how well writers and speakers use language to support ideas and arguments, with substantial support.", "…with moderate support, identifying the specific language used.", "…with light support, identifying specific language and its effectiveness.")}
${row("8", "Analyzing language choices", "Explain how different common words with similar meanings (<i>walk</i> vs. <i>scurry</i>) create different effects.", "Explain how phrasing, words with similar meanings, and figurative language create shades of meaning.", "Explain how phrasing, nuanced word choice and figurative language create shades of meaning and effects on the audience.")}
<tr class="eg-mode"><td colspan="4">C. Productive · creating oral presentations and written texts</td></tr>
${row("9", "Presenting", "Plan and deliver very brief oral presentations (an opinion, a description of a scene).", "Plan and deliver brief presentations on a variety of topics (e.g., explaining a process).", "Plan and deliver longer presentations on a variety of topics, using details and evidence.")}
${row("10", "Writing", "<b>a.</b> Write short literary and informational texts (e.g., a description of an animal), together and alone. <b>b.</b> Write brief summaries with complete sentences and key words (from notes or organizers).", "<b>a.</b> Write longer texts. <b>b.</b> Write increasingly concise summaries.", "<b>a.</b> Write longer, more detailed and cohesive texts. <b>b.</b> Write clear and coherent summaries.")}
${row("11", "Justifying / arguing", "<b>a.</b> Justify opinions with some textual evidence or background knowledge. <b>b.</b> Temper statements with familiar modals (<i>can, may</i>).", "<b>a.</b> …with relevant textual evidence. <b>b.</b> …with a variety of familiar modals (<i>maybe, probably, can, must</i>).", "<b>a.</b> …with detailed and relevant evidence. <b>b.</b> …with nuanced modals (<i>maybe, probably, definitely, should, would, might</i>) and phrasing (<i>In my opinion…</i>).")}
${row("12", "Selecting language resources", "<b>a.</b> Use a select number of general academic and content words to add some precision. <b>b.</b> Use word parts in basic ways (<i>walked, she likes</i>).", "<b>a.</b> Use a growing set of academic words, synonyms and antonyms for precision. <b>b.</b> Use a growing number of word parts (<i>walking, impossible</i>).", "<b>a.</b> Use an expanded set of academic words, synonyms, antonyms and figurative language. <b>b.</b> Use word parts in a variety of ways (<i>teach → teacher</i>, <i>happy → unhappily</i>).")}
</tbody></table>

<h2 class="eg-part">Part II · Learning About How English Works</h2>
<table class="eg-table">${head}<tbody>
<tr class="eg-mode"><td colspan="4">A. Structuring cohesive texts</td></tr>
${row("1", "Understanding text structure", "Apply how text types are organized (e.g., narratives in sequence) to reading and writing basic texts.", "…(e.g., opinions organized around reasons and evidence) to writing texts with increasing cohesion.", "…(e.g., a history account told in time order vs. an opinion built on reasons) to writing cohesive texts.")}
${row("2", "Understanding cohesion", "<b>a.</b> Refer back with pronouns. <b>b.</b> Link ideas with everyday words (<i>first, yesterday</i>).", "<b>a.</b> Refer back with pronouns and synonyms. <b>b.</b> Link with a growing number of connectors (<i>for example, in the first place, as a result</i>).", "<b>a.</b> Refer back with pronouns, synonyms and nominalizations. <b>b.</b> Link with a variety of connectors (<i>for instance, in addition, at the end</i>).")}
<tr class="eg-mode"><td colspan="4">B. Expanding and enriching ideas</td></tr>
${row("3", "Using verbs and verb phrases", "Use verbs in different tenses (past, present, future, simple, progressive) suited to the text type, on familiar topics.", "…including the perfect tenses, on an increasing variety of topics.", "…a wide variety of tenses, suited to the text type and discipline, on a variety of topics.")}
${row("4", "Using nouns and noun phrases", "Expand noun phrases in simple ways (adding an adjective).", "Expand noun phrases in a growing number of ways (adjectives, simple embedded clauses).", "Expand noun phrases in a variety of ways (comparatives, superlatives, embedded clauses).")}
${row("5", "Modifying to add details", "Add details with familiar adverbials (basic prepositional phrases) for time, manner, place, cause.", "…with a growing variety of adverbials.", "…with a wide variety of adverbials.")}
<tr class="eg-mode"><td colspan="4">C. Connecting and condensing ideas</td></tr>
${row("6", "Connecting ideas", "Combine clauses in a few basic ways (compound sentences with <i>and, but, so</i>).", "Combine clauses in a growing number of ways (compound and complex sentences) to show how ideas relate.", "Combine clauses in a variety of ways (e.g., a concession with <i>even though</i>) to connect and join ideas.")}
${row("7", "Condensing ideas", "Condense ideas in simple ways (<i>It's green. It's red.</i> → <i>It's green and red.</i>).", "…in a growing number of ways (embedded clauses, nominalization).", "…in a variety of ways (various embedded clauses, nominalization) to create precise, detailed sentences.")}
</tbody></table>

<h2 class="eg-part">Part III · Using Foundational Literacy Skills (grade 5)</h2>
<div class="eg-p3">
  <div>In grade 5, foundational skills focus on <b>phonics and word recognition</b> (decoding multisyllabic words, using roots and affixes) and <b>fluency</b> (accuracy, rate, expression), taught <b>as needed</b> based on assessment, especially for newcomers.</div>
  <div>Consider each student's <b>home-language literacy</b>, how their language is <b>similar to and different from English</b> (sounds, writing system, grammar), and whether they already read in their home language (skills like decoding and comprehension transfer).</div>
</div>

<footer class="eg-foot">Condensed from the <b>California English Language Development Standards</b> (CDE, 2014), grade 5. Wording is shortened; for the exact grade 5 standards, see cde.ca.gov/sp/ml/documents/eldstndspublication14.pdf.</footer>`;
