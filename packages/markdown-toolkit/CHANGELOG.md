# Changelog

## [2.2.3](https://github.com/streetsidesoftware/toolbox/compare/@streetsidesoftware/markdown-toolkit@2.2.2...@streetsidesoftware/markdown-toolkit@2.2.3) (2026-12-16)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @streetsidesoftware/placeholders bumped to 1.1.3
  * devDependencies
    * @streetsidesoftware/test-each bumped to 1.2.0

## [2.2.2](https://github.com/streetsidesoftware/toolbox/compare/@streetsidesoftware/markdown-toolkit@2.2.1...@streetsidesoftware/markdown-toolkit@2.2.2) (2026-12-11)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @streetsidesoftware/placeholders bumped to 1.1.2
  * devDependencies
    * @streetsidesoftware/test-each bumped to 1.1.0

## [2.2.1](https://github.com/streetsidesoftware/toolbox/compare/@streetsidesoftware/markdown-toolkit@2.2.0...@streetsidesoftware/markdown-toolkit@2.2.1) (2026-11-23)


### Updates and Bug Fixes

* **markdown-toolkit:** keep the line ending before an emptied last line of an inline template ([#241](https://github.com/streetsidesoftware/toolbox/issues/241)) ([eb4eaa3](https://github.com/streetsidesoftware/toolbox/commit/eb4eaa3dce06d664abd698a8bada1f05c0152fd9))

## [2.2.0](https://github.com/streetsidesoftware/toolbox/compare/@streetsidesoftware/markdown-toolkit@2.1.0...@streetsidesoftware/markdown-toolkit@2.2.0) (2026-11-13)


### Features

* **markdown-toolkit:** read and replace a document's frontmatter ([#174](https://github.com/streetsidesoftware/toolbox/issues/174)) ([bd5b5e7](https://github.com/streetsidesoftware/toolbox/commit/bd5b5e7aa856e629d6383180fce576acff4597ad))


### Updates and Bug Fixes

* **markdown-toolkit:** accept parsed values with formatting in template and blockTemplate ([#163](https://github.com/streetsidesoftware/toolbox/issues/163)) ([f8e590a](https://github.com/streetsidesoftware/toolbox/commit/f8e590a5edb2291219c96e8066f9f239e4db932e))
* **markdown-toolkit:** leave out frontmatter after other content ([#173](https://github.com/streetsidesoftware/toolbox/issues/173)) ([f9242d2](https://github.com/streetsidesoftware/toolbox/commit/f9242d2491d76f36b4bf82710199bf4271244186))
* **markdown-toolkit:** rename isMarkdown to isMDElement ([#194](https://github.com/streetsidesoftware/toolbox/issues/194)) ([5da40a6](https://github.com/streetsidesoftware/toolbox/commit/5da40a658ca2cdfd54f1f65883c6a18a3bbb2397))
* **markdown-toolkit:** rename TemplateValues to TemplateReplacements ([#185](https://github.com/streetsidesoftware/toolbox/issues/185)) ([34b31ce](https://github.com/streetsidesoftware/toolbox/commit/34b31cede8fdd8b2a521e48fa3ad63b64a295cd2))
* **markdown-toolkit:** state the rule in errors for wrong input, and throw TypeError ([#199](https://github.com/streetsidesoftware/toolbox/issues/199)) ([2056b50](https://github.com/streetsidesoftware/toolbox/commit/2056b50522272b4cc7c1b305366c9d2a9e157681))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @streetsidesoftware/placeholders bumped to 1.1.1

## [2.1.0](https://github.com/streetsidesoftware/toolbox/compare/@streetsidesoftware/markdown-toolkit@2.0.1...@streetsidesoftware/markdown-toolkit@2.1.0) (2026-11-04)


### Features

* **markdown-toolkit:** add blockComment and inlineComment ([#155](https://github.com/streetsidesoftware/toolbox/issues/155)) ([1278bf7](https://github.com/streetsidesoftware/toolbox/commit/1278bf76053e4b3fb2222dce5c6433730a513b9c))


### Updates and Bug Fixes

* **markdown-toolkit:** keep third-party imports out of the published types ([#147](https://github.com/streetsidesoftware/toolbox/issues/147)) ([7a64d60](https://github.com/streetsidesoftware/toolbox/commit/7a64d6078282d0328c333a6bca544f3b586e9372))
* **markdown-toolkit:** write inline elements in a summary, term or cell as HTML ([#149](https://github.com/streetsidesoftware/toolbox/issues/149)) ([ab857fb](https://github.com/streetsidesoftware/toolbox/commit/ab857fb37ab34203bd6921b5b74557c25d41ae9d))

## [2.0.1](https://github.com/streetsidesoftware/toolbox/compare/@streetsidesoftware/markdown-toolkit@2.0.0...@streetsidesoftware/markdown-toolkit@2.0.1) (2026-11-03)


### Updates and Bug Fixes

* **markdown-toolkit:** add sup and sub builders ([#139](https://github.com/streetsidesoftware/toolbox/issues/139)) ([2e4f451](https://github.com/streetsidesoftware/toolbox/commit/2e4f451de90df4eed2ec19b7d4a5e5fab6814806))
* **markdown-toolkit:** keep adjacent code spans apart ([#136](https://github.com/streetsidesoftware/toolbox/issues/136)) ([5b97daa](https://github.com/streetsidesoftware/toolbox/commit/5b97daab7a2e7937fd88b0923c767893a883b9de))
* **markdown-toolkit:** keep an HTML entity written in Markdown as an entity ([#137](https://github.com/streetsidesoftware/toolbox/issues/137)) ([0690cd5](https://github.com/streetsidesoftware/toolbox/commit/0690cd51ab67e15914d7a544985e7161cd649280))
* **markdown-toolkit:** make empty parse() and template() results inline ([#138](https://github.com/streetsidesoftware/toolbox/issues/138)) ([355795c](https://github.com/streetsidesoftware/toolbox/commit/355795c7b8348b1d5770153a1c8d940b763784e4))

## [2.0.0](https://github.com/streetsidesoftware/toolbox/compare/@streetsidesoftware/markdown-toolkit@1.1.1...@streetsidesoftware/markdown-toolkit@2.0.0) (2026-11-03)


### ⚠ BREAKING CHANGES

* **markdown-toolkit:** Each argument of `document`, `listItem` and `details` now starts a new line. For example, `listItem('See ', link('docs', url), '.')` used to give `- See [docs](url).` and now puts `See`, the link and `.` on three lines. To keep a sentence together, pass its parts as one array: `listItem(['See ', link('docs', url), '.'])`. A newline in a string now gives a line break on the page, where before it showed as a space. Spaces at the start or end of an argument, paragraph or heading are dropped. Use `htmlEntity(' ')` to keep one. The `blockText` builder also drops spaces at the start and end of each line.

### Features

* **markdown-toolkit:** accept a resolver function for template values ([#125](https://github.com/streetsidesoftware/toolbox/issues/125)) ([7f83364](https://github.com/streetsidesoftware/toolbox/commit/7f83364c80021d6f8879fae9089d343c1915b00c))
* **markdown-toolkit:** add `p` as an alias of `paragraph` ([#80](https://github.com/streetsidesoftware/toolbox/issues/80)) ([f13a216](https://github.com/streetsidesoftware/toolbox/commit/f13a216ab8b843914172e2e3c86bf740313c7648))
* **markdown-toolkit:** add a GFM table builder ([#76](https://github.com/streetsidesoftware/toolbox/issues/76)) ([b030c0b](https://github.com/streetsidesoftware/toolbox/commit/b030c0b0f38017eaa3553291546a4f2edf4ee8b5))
* **markdown-toolkit:** add an HTML table builder ([#87](https://github.com/streetsidesoftware/toolbox/issues/87)) ([d2aee36](https://github.com/streetsidesoftware/toolbox/commit/d2aee36935ae978b33de5cb55568e0814780364a))
* **markdown-toolkit:** add htmlEntity ([#117](https://github.com/streetsidesoftware/toolbox/issues/117)) ([bbf3fb0](https://github.com/streetsidesoftware/toolbox/commit/bbf3fb0778e542f86b6b45e845de33b12964809e))
* **markdown-toolkit:** add li and taskListItem for list items with a checkbox ([#119](https://github.com/streetsidesoftware/toolbox/issues/119)) ([e09a225](https://github.com/streetsidesoftware/toolbox/commit/e09a2251b3aa27b1bcb3ac43e6db21e45a680b0b))
* **markdown-toolkit:** add numbered lists ([#114](https://github.com/streetsidesoftware/toolbox/issues/114)) ([bf07459](https://github.com/streetsidesoftware/toolbox/commit/bf074595143dfb2179466d71cf8ccbdc27306888))
* **markdown-toolkit:** give each element a type to tell it apart ([#88](https://github.com/streetsidesoftware/toolbox/issues/88)) ([55896d0](https://github.com/streetsidesoftware/toolbox/commit/55896d0f4440f0d9323318a23605b65a10eae4ee))
* **markdown-toolkit:** put each argument of document, listItem and details on its own line ([c1ef030](https://github.com/streetsidesoftware/toolbox/commit/c1ef03016ff275cbf67bf3e413b75d21fba19c53))


### Updates and Bug Fixes

* **markdown-toolkit:** keep an autolink with a placeholder as an autolink ([#129](https://github.com/streetsidesoftware/toolbox/issues/129)) ([a641fce](https://github.com/streetsidesoftware/toolbox/commit/a641fced426453560d47ea6b5d3ed87a3ccd11db))
* **markdown-toolkit:** let listItem take pieces spread from an array ([#133](https://github.com/streetsidesoftware/toolbox/issues/133)) ([2760043](https://github.com/streetsidesoftware/toolbox/commit/27600432bdeeaccce610e934e36cb00f3d928dfe))
* **markdown-toolkit:** let substitutePlaceholders take a string ([#106](https://github.com/streetsidesoftware/toolbox/issues/106)) ([994b021](https://github.com/streetsidesoftware/toolbox/commit/994b0219272b0d0bd411cfc00cda630597446ea4))
* **markdown-toolkit:** make list items outside a list form a list ([#112](https://github.com/streetsidesoftware/toolbox/issues/112)) ([621b466](https://github.com/streetsidesoftware/toolbox/commit/621b4665b0996fbaca6c43efcc8d85aec47054ad))
* **markdown-toolkit:** name HTML in the error for a wrong-kind placeholder value ([#73](https://github.com/streetsidesoftware/toolbox/issues/73)) ([3ee7390](https://github.com/streetsidesoftware/toolbox/commit/3ee73901004bb1e11926d58d97cd5dbfef195671))
* **markdown-toolkit:** render empty formatting and paragraphs as nothing ([#110](https://github.com/streetsidesoftware/toolbox/issues/110)) ([0073f47](https://github.com/streetsidesoftware/toolbox/commit/0073f47feddb37b394d6b926de2fdfaae11d2dbe))
* **markdown-toolkit:** show empty formatting as a space ([#113](https://github.com/streetsidesoftware/toolbox/issues/113)) ([65128f4](https://github.com/streetsidesoftware/toolbox/commit/65128f4d789047aad825fa7f97745297182f52c8))
* **markdown-toolkit:** show empty inline code as a space ([#111](https://github.com/streetsidesoftware/toolbox/issues/111)) ([24be7e0](https://github.com/streetsidesoftware/toolbox/commit/24be7e0f51b3514cb7d42261679be86121ba9e6c))
* **markdown-toolkit:** substitute placeholders in link URLs and titles ([#126](https://github.com/streetsidesoftware/toolbox/issues/126)) ([533f218](https://github.com/streetsidesoftware/toolbox/commit/533f2181c4b110ff9e1e6b250c84d27400ae1379))
* **markdown-toolkit:** support list item options ([#120](https://github.com/streetsidesoftware/toolbox/issues/120)) ([8f3f71e](https://github.com/streetsidesoftware/toolbox/commit/8f3f71e39dcb20106e252b0d24c5901bcb977270))

## [1.1.1](https://github.com/streetsidesoftware/toolbox/compare/@streetsidesoftware/markdown-toolkit@1.1.0...@streetsidesoftware/markdown-toolkit@1.1.1) (2026-10-28)


### Updates and Bug Fixes

* **markdown-toolkit:** leave empty lines in a frontmatter value empty ([#69](https://github.com/streetsidesoftware/toolbox/issues/69)) ([9c27dd1](https://github.com/streetsidesoftware/toolbox/commit/9c27dd1124edcdceb2d8e7e36a744e97f37ed829))
* **markdown-toolkit:** rename Markdown values to elements ([#72](https://github.com/streetsidesoftware/toolbox/issues/72)) ([0ff128a](https://github.com/streetsidesoftware/toolbox/commit/0ff128a89e1c9a22e93a660d88d2aaa671101a1f))

## [1.1.0](https://github.com/streetsidesoftware/toolbox/compare/@streetsidesoftware/markdown-toolkit@1.0.1...@streetsidesoftware/markdown-toolkit@1.1.0) (2026-10-28)


### Features

* **markdown-toolkit:** add details and definitionList builders ([#60](https://github.com/streetsidesoftware/toolbox/issues/60)) ([3cb6dbc](https://github.com/streetsidesoftware/toolbox/commit/3cb6dbce1f1016754711b0aadb02e8bcd90f5000))
* **markdown-toolkit:** add frontmatter, parseDocument and templateDocument ([#61](https://github.com/streetsidesoftware/toolbox/issues/61)) ([54532f7](https://github.com/streetsidesoftware/toolbox/commit/54532f703d819f85029251510d26e229d9d580c0))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @streetsidesoftware/placeholders bumped to 1.1.0
  * devDependencies
    * @streetsidesoftware/unindent bumped to 1.0.1

## [1.0.1](https://github.com/streetsidesoftware/toolbox/compare/@streetsidesoftware/markdown-toolkit@1.0.0...@streetsidesoftware/markdown-toolkit@1.0.1) (2026-10-27)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @streetsidesoftware/placeholders bumped to 1.0.1

## [1.0.0](https://github.com/streetsidesoftware/toolbox/compare/@streetsidesoftware/markdown-toolkit@0.0.1-alpha.0...@streetsidesoftware/markdown-toolkit@1.0.0) (2026-10-27)


### Features

* **markdown-toolkit:** publish to npm ([#42](https://github.com/streetsidesoftware/toolbox/issues/42)) ([7af5027](https://github.com/streetsidesoftware/toolbox/commit/7af5027669a28a0c8572b2d1a4ab7dd0ed5fc499))


### Updates and Bug Fixes

* **markdown-toolkit:** drop the backslash escape for placeholders ([#49](https://github.com/streetsidesoftware/toolbox/issues/49)) ([eb495c2](https://github.com/streetsidesoftware/toolbox/commit/eb495c248994ab0afd28259d586527fc1503a33d))
* **markdown-toolkit:** keep a placeholder a template can't fill ([#51](https://github.com/streetsidesoftware/toolbox/issues/51)) ([0ca9329](https://github.com/streetsidesoftware/toolbox/commit/0ca9329cffbe527f4fbfcaba42ebc99a9a67684c))
* **markdown-toolkit:** rename the package from markdown-builders ([#37](https://github.com/streetsidesoftware/toolbox/issues/37)) ([2b59c0a](https://github.com/streetsidesoftware/toolbox/commit/2b59c0adf4f284fc383aa199f69110c3e8e3fffa))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @streetsidesoftware/test-each bumped to 1.0.0
