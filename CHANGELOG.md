# Changelog

## [3.2.0](https://github.com/streetsidesoftware/toolbox/compare/toolbox@3.1.0...toolbox@3.2.0) (2026-12-20)


### Features

* **tmlanguage-to-caret:** write and check caret files ([#353](https://github.com/streetsidesoftware/toolbox/issues/353)) ([58fc64e](https://github.com/streetsidesoftware/toolbox/commit/58fc64e1f4c1eb40edb518039ed38c60e0a2a415))


### Updates and Bug Fixes

* **caret-annotations:** make the parts of a caret file easier to tell apart ([#355](https://github.com/streetsidesoftware/toolbox/issues/355)) ([efc9faf](https://github.com/streetsidesoftware/toolbox/commit/efc9faf23bb942b76038b8e8c35a37e0dbcf005a))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @streetsidesoftware/tmlanguage-to-caret bumped to 1.1.0

## [3.1.0](https://github.com/streetsidesoftware/toolbox/compare/toolbox@3.0.0...toolbox@3.1.0) (2026-12-19)


### Features

* **caret-annotations:** add the caret-annotations package ([#339](https://github.com/streetsidesoftware/toolbox/issues/339)) ([86baa8c](https://github.com/streetsidesoftware/toolbox/commit/86baa8cb9df2e37605e6d0f4be918d2df0b5e560))
* **caret-annotations:** publish to npm ([#344](https://github.com/streetsidesoftware/toolbox/issues/344)) ([1510f19](https://github.com/streetsidesoftware/toolbox/commit/1510f1946a2c8ffb29dcf8f2ff626c261e125533))
* **tmlanguage-to-caret:** publish to npm ([#349](https://github.com/streetsidesoftware/toolbox/issues/349)) ([0dfd218](https://github.com/streetsidesoftware/toolbox/commit/0dfd218cba897c9cf411ad02d4c5db3a97774b62))
* **tmlanguage-to-caret:** show a tmLanguage grammar's scopes as a caret file ([#345](https://github.com/streetsidesoftware/toolbox/issues/345)) ([5643a83](https://github.com/streetsidesoftware/toolbox/commit/5643a839df28aac864ae46c15952c684e069dec4))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @streetsidesoftware/tmlanguage-to-caret bumped to 1.0.0

## [3.0.0](https://github.com/streetsidesoftware/toolbox/compare/toolbox@2.7.0...toolbox@3.0.0) (2026-12-16)


### ⚠ BREAKING CHANGES

* **copy-github-files:** copy from the latest release by default ([#319](https://github.com/streetsidesoftware/toolbox/issues/319))

### Features

* **copy-github-files:** choose the user agent ([#321](https://github.com/streetsidesoftware/toolbox/issues/321)) ([51d632c](https://github.com/streetsidesoftware/toolbox/commit/51d632c9dec08729c950cb06c4ec51e3adf95baf))
* **copy-github-files:** copy from the latest release by default ([#319](https://github.com/streetsidesoftware/toolbox/issues/319)) ([1184dfa](https://github.com/streetsidesoftware/toolbox/commit/1184dfa53da858f564597cd5b8047893065697ae))
* **test-each:** add test with subtests from a list or table ([#327](https://github.com/streetsidesoftware/toolbox/issues/327)) ([96b78e2](https://github.com/streetsidesoftware/toolbox/commit/96b78e24dd2da7b6f399d30d5934d97cef09ea2c))
* **test-each:** add testFor and describeFor for lists ([#318](https://github.com/streetsidesoftware/toolbox/issues/318)) ([3fae22e](https://github.com/streetsidesoftware/toolbox/commit/3fae22e95c49944f1752fc73659ef9d8d0360623))


### Updates and Bug Fixes

* **copy-github-files:** name the source file paths and target folder clearly ([#323](https://github.com/streetsidesoftware/toolbox/issues/323)) ([f2df9e0](https://github.com/streetsidesoftware/toolbox/commit/f2df9e041ce3bf6e6cd31fa5af6cc5752794fcbb))
* **copy-github-files:** use AssertionError for wrong input ([#326](https://github.com/streetsidesoftware/toolbox/issues/326)) ([dc90a42](https://github.com/streetsidesoftware/toolbox/commit/dc90a42668e42339df011a4aca1a393613522bad))

## [2.7.0](https://github.com/streetsidesoftware/toolbox/compare/toolbox@2.6.0...toolbox@2.7.0) (2026-12-11)


### Features

* **test-each:** pass node:test options to every row ([#281](https://github.com/streetsidesoftware/toolbox/issues/281)) ([67557b7](https://github.com/streetsidesoftware/toolbox/commit/67557b78712705d9d9bb41794fe0472976173a16))
* **test-each:** pass the row type to testEach and describeEach ([#290](https://github.com/streetsidesoftware/toolbox/issues/290)) ([d9ad07b](https://github.com/streetsidesoftware/toolbox/commit/d9ad07b448cb1f8ee4195dc4623cd30f1cf46e38))


### Updates and Bug Fixes

* **env-toolkit:** return undefined for names that match Object.prototype properties ([#275](https://github.com/streetsidesoftware/toolbox/issues/275)) ([cc3fbe8](https://github.com/streetsidesoftware/toolbox/commit/cc3fbe8f7834cfa7c61a43a26cc67db54494c7e5))
* **test-each:** let a test use a row without declaring its type ([#288](https://github.com/streetsidesoftware/toolbox/issues/288)) ([749f108](https://github.com/streetsidesoftware/toolbox/commit/749f1089d41998bb5e2333cc43f99f0e718f0cd5))

## [2.6.0](https://github.com/streetsidesoftware/toolbox/compare/toolbox@2.5.0...toolbox@2.6.0) (2026-12-04)


### Features

* Add env-toolkit, Deno-safe environment variable reads ([#266](https://github.com/streetsidesoftware/toolbox/issues/266)) ([865123b](https://github.com/streetsidesoftware/toolbox/commit/865123b244e610ea3cd21f3d05bf519d3b9bc4ab))
* **env-toolkit:** publish to npm ([#269](https://github.com/streetsidesoftware/toolbox/issues/269)) ([edcedaa](https://github.com/streetsidesoftware/toolbox/commit/edcedaa93f8d247337797b3b3e03dd858c709779))

## [2.5.0](https://github.com/streetsidesoftware/toolbox/compare/toolbox@2.4.0...toolbox@2.5.0) (2026-11-25)


### Features

* **auto-resolve-map:** add the auto-resolve-map package ([#254](https://github.com/streetsidesoftware/toolbox/issues/254)) ([14bec02](https://github.com/streetsidesoftware/toolbox/commit/14bec02545a3f4f1a96b4c2f69d93fc73bab1f3a))
* **auto-resolve-map:** publish to npm ([#259](https://github.com/streetsidesoftware/toolbox/issues/259)) ([0f91fd3](https://github.com/streetsidesoftware/toolbox/commit/0f91fd39576921ee7f2282c4237f91e25279d094))

## [2.4.0](https://github.com/streetsidesoftware/toolbox/compare/toolbox@2.3.0...toolbox@2.4.0) (2026-11-25)


### Features

* **copy-github-files:** support simple glob patterns and --exclude ([#247](https://github.com/streetsidesoftware/toolbox/issues/247)) ([fea05b2](https://github.com/streetsidesoftware/toolbox/commit/fea05b2584e603fbb5853587c93b4b04b6d0589e))

## [2.3.0](https://github.com/streetsidesoftware/toolbox/compare/toolbox@2.2.0...toolbox@2.3.0) (2026-11-23)


### Features

* **copy-github-files:** add a command and library that copy files from a GitHub repository ([#219](https://github.com/streetsidesoftware/toolbox/issues/219)) ([e0b928e](https://github.com/streetsidesoftware/toolbox/commit/e0b928ef326899def7dbbaeceaaa292fe58e9d0e))
* **copy-github-files:** publish to npm ([#236](https://github.com/streetsidesoftware/toolbox/issues/236)) ([de573dd](https://github.com/streetsidesoftware/toolbox/commit/de573dd20108f35f75edaca8d26b0950d50ba16c))
* **markdown-sanitizer:** add a markdown-sanitizer command ([#226](https://github.com/streetsidesoftware/toolbox/issues/226)) ([1aeffcc](https://github.com/streetsidesoftware/toolbox/commit/1aeffcc4ab6bfd1979adce56729b5c2330924fa4))
* **markdown-sanitizer:** find text that the page hides in Markdown ([#220](https://github.com/streetsidesoftware/toolbox/issues/220)) ([d831065](https://github.com/streetsidesoftware/toolbox/commit/d831065e19e9b2780ed0d539cdb67e27b2d2b0cf))
* **markdown-sanitizer:** publish to npm ([#235](https://github.com/streetsidesoftware/toolbox/issues/235)) ([50c6111](https://github.com/streetsidesoftware/toolbox/commit/50c6111b71d953c54511da303923b262b7cc0007))


### Updates and Bug Fixes

* **markdown-sanitizer:** remove hidden text in one pass ([#228](https://github.com/streetsidesoftware/toolbox/issues/228)) ([9fd1ae8](https://github.com/streetsidesoftware/toolbox/commit/9fd1ae84f45a026e58510b1af3c1cd04cd0b901c))
* **markdown-toolkit:** keep the line ending before an emptied last line of an inline template ([#241](https://github.com/streetsidesoftware/toolbox/issues/241)) ([eb4eaa3](https://github.com/streetsidesoftware/toolbox/commit/eb4eaa3dce06d664abd698a8bada1f05c0152fd9))


### Performance Improvements

* **markdown-sanitizer:** search for each line from the last one found ([#227](https://github.com/streetsidesoftware/toolbox/issues/227)) ([82e2dcb](https://github.com/streetsidesoftware/toolbox/commit/82e2dcb695b8492d0c622634920371a12fa4df4c))

## [2.2.0](https://github.com/streetsidesoftware/toolbox/compare/toolbox@2.1.0...toolbox@2.2.0) (2026-11-13)


### Features

* **github-action-toolkit:** add the github-action-toolkit package ([#187](https://github.com/streetsidesoftware/toolbox/issues/187)) ([d2ac9a6](https://github.com/streetsidesoftware/toolbox/commit/d2ac9a6eeb28345e6ff89d75b36c60a52b5c7321))
* **github-action-toolkit:** publish to npm ([#208](https://github.com/streetsidesoftware/toolbox/issues/208)) ([e19f8f8](https://github.com/streetsidesoftware/toolbox/commit/e19f8f89419f45f79ddbaa20d2627b0d90fcd273))
* **markdown-toolkit:** read and replace a document's frontmatter ([#174](https://github.com/streetsidesoftware/toolbox/issues/174)) ([bd5b5e7](https://github.com/streetsidesoftware/toolbox/commit/bd5b5e7aa856e629d6383180fce576acff4597ad))


### Updates and Bug Fixes

* **markdown-toolkit:** accept parsed values with formatting in template and blockTemplate ([#163](https://github.com/streetsidesoftware/toolbox/issues/163)) ([f8e590a](https://github.com/streetsidesoftware/toolbox/commit/f8e590a5edb2291219c96e8066f9f239e4db932e))
* **markdown-toolkit:** leave out frontmatter after other content ([#173](https://github.com/streetsidesoftware/toolbox/issues/173)) ([f9242d2](https://github.com/streetsidesoftware/toolbox/commit/f9242d2491d76f36b4bf82710199bf4271244186))
* **markdown-toolkit:** rename isMarkdown to isMDElement ([#194](https://github.com/streetsidesoftware/toolbox/issues/194)) ([5da40a6](https://github.com/streetsidesoftware/toolbox/commit/5da40a658ca2cdfd54f1f65883c6a18a3bbb2397))
* **markdown-toolkit:** rename TemplateValues to TemplateReplacements ([#185](https://github.com/streetsidesoftware/toolbox/issues/185)) ([34b31ce](https://github.com/streetsidesoftware/toolbox/commit/34b31cede8fdd8b2a521e48fa3ad63b64a295cd2))
* **markdown-toolkit:** state the rule in errors for wrong input, and throw TypeError ([#199](https://github.com/streetsidesoftware/toolbox/issues/199)) ([2056b50](https://github.com/streetsidesoftware/toolbox/commit/2056b50522272b4cc7c1b305366c9d2a9e157681))
* **placeholders:** rename PlaceholderValues to PlaceholderReplacements ([#181](https://github.com/streetsidesoftware/toolbox/issues/181)) ([588054e](https://github.com/streetsidesoftware/toolbox/commit/588054e662dae03be3493d36309574dd418797ee))

## [2.1.0](https://github.com/streetsidesoftware/toolbox/compare/toolbox@2.0.1...toolbox@2.1.0) (2026-11-04)


### Features

* **markdown-toolkit:** add blockComment and inlineComment ([#155](https://github.com/streetsidesoftware/toolbox/issues/155)) ([1278bf7](https://github.com/streetsidesoftware/toolbox/commit/1278bf76053e4b3fb2222dce5c6433730a513b9c))


### Updates and Bug Fixes

* **markdown-toolkit:** keep third-party imports out of the published types ([#147](https://github.com/streetsidesoftware/toolbox/issues/147)) ([7a64d60](https://github.com/streetsidesoftware/toolbox/commit/7a64d6078282d0328c333a6bca544f3b586e9372))
* **markdown-toolkit:** write inline elements in a summary, term or cell as HTML ([#149](https://github.com/streetsidesoftware/toolbox/issues/149)) ([ab857fb](https://github.com/streetsidesoftware/toolbox/commit/ab857fb37ab34203bd6921b5b74557c25d41ae9d))

## [2.0.1](https://github.com/streetsidesoftware/toolbox/compare/toolbox@2.0.0...toolbox@2.0.1) (2026-11-03)


### Updates and Bug Fixes

* **markdown-toolkit:** add sup and sub builders ([#139](https://github.com/streetsidesoftware/toolbox/issues/139)) ([2e4f451](https://github.com/streetsidesoftware/toolbox/commit/2e4f451de90df4eed2ec19b7d4a5e5fab6814806))
* **markdown-toolkit:** keep adjacent code spans apart ([#136](https://github.com/streetsidesoftware/toolbox/issues/136)) ([5b97daa](https://github.com/streetsidesoftware/toolbox/commit/5b97daab7a2e7937fd88b0923c767893a883b9de))
* **markdown-toolkit:** keep an HTML entity written in Markdown as an entity ([#137](https://github.com/streetsidesoftware/toolbox/issues/137)) ([0690cd5](https://github.com/streetsidesoftware/toolbox/commit/0690cd51ab67e15914d7a544985e7161cd649280))
* **markdown-toolkit:** make empty parse() and template() results inline ([#138](https://github.com/streetsidesoftware/toolbox/issues/138)) ([355795c](https://github.com/streetsidesoftware/toolbox/commit/355795c7b8348b1d5770153a1c8d940b763784e4))

## [2.0.0](https://github.com/streetsidesoftware/toolbox/compare/toolbox@1.2.1...toolbox@2.0.0) (2026-11-03)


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

## [1.2.1](https://github.com/streetsidesoftware/toolbox/compare/toolbox@1.2.0...toolbox@1.2.1) (2026-10-28)


### Updates and Bug Fixes

* **markdown-toolkit:** leave empty lines in a frontmatter value empty ([#69](https://github.com/streetsidesoftware/toolbox/issues/69)) ([9c27dd1](https://github.com/streetsidesoftware/toolbox/commit/9c27dd1124edcdceb2d8e7e36a744e97f37ed829))
* **markdown-toolkit:** rename Markdown values to elements ([#72](https://github.com/streetsidesoftware/toolbox/issues/72)) ([0ff128a](https://github.com/streetsidesoftware/toolbox/commit/0ff128a89e1c9a22e93a660d88d2aaa671101a1f))

## [1.2.0](https://github.com/streetsidesoftware/toolbox/compare/toolbox@1.1.1...toolbox@1.2.0) (2026-10-28)


### Features

* **markdown-toolkit:** add details and definitionList builders ([#60](https://github.com/streetsidesoftware/toolbox/issues/60)) ([3cb6dbc](https://github.com/streetsidesoftware/toolbox/commit/3cb6dbce1f1016754711b0aadb02e8bcd90f5000))
* **markdown-toolkit:** add frontmatter, parseDocument and templateDocument ([#61](https://github.com/streetsidesoftware/toolbox/issues/61)) ([54532f7](https://github.com/streetsidesoftware/toolbox/commit/54532f703d819f85029251510d26e229d9d580c0))
* **placeholders:** indent multi-line values to the placeholder's line ([#64](https://github.com/streetsidesoftware/toolbox/issues/64)) ([a0799bc](https://github.com/streetsidesoftware/toolbox/commit/a0799bcabf608ff7df28075aef68c621ae2a7be4))


### Updates and Bug Fixes

* **unindent:** leave empty lines in a value empty ([#65](https://github.com/streetsidesoftware/toolbox/issues/65)) ([fdc130d](https://github.com/streetsidesoftware/toolbox/commit/fdc130d7da6cd60322237cfe168860c989e503e2))

## [1.1.1](https://github.com/streetsidesoftware/toolbox/compare/toolbox@1.1.0...toolbox@1.1.1) (2026-10-27)


### Updates and Bug Fixes

* **placeholders:** return an iterable from listPlaceholders ([#58](https://github.com/streetsidesoftware/toolbox/issues/58)) ([869038c](https://github.com/streetsidesoftware/toolbox/commit/869038c2aaf4e106cdb3514f14abdf7ac43a4181))

## [1.1.0](https://github.com/streetsidesoftware/toolbox/compare/toolbox@1.0.0...toolbox@1.1.0) (2026-10-27)


### Features

* **markdown-builders:** add the Markdown builders package ([#27](https://github.com/streetsidesoftware/toolbox/issues/27)) ([fa4b7ad](https://github.com/streetsidesoftware/toolbox/commit/fa4b7ad6d6c2a372113fa4926dfe9ff411c44132))
* **markdown-builders:** publish to npm ([#34](https://github.com/streetsidesoftware/toolbox/issues/34)) ([0b77d9e](https://github.com/streetsidesoftware/toolbox/commit/0b77d9e4d4c652699a4b5aec7675d2701b100a07))
* **markdown-toolkit:** publish to npm ([#42](https://github.com/streetsidesoftware/toolbox/issues/42)) ([7af5027](https://github.com/streetsidesoftware/toolbox/commit/7af5027669a28a0c8572b2d1a4ab7dd0ed5fc499))
* **placeholders:** add the placeholders package ([#50](https://github.com/streetsidesoftware/toolbox/issues/50)) ([a22f178](https://github.com/streetsidesoftware/toolbox/commit/a22f1782b80fc8ab9ddd746dd0f68e1f33f42a0c))
* **placeholders:** publish to npm ([#54](https://github.com/streetsidesoftware/toolbox/issues/54)) ([3fedfc9](https://github.com/streetsidesoftware/toolbox/commit/3fedfc9be720f4a49285683233d6ed674b5b20b1))
* **test-each:** add the test-each package ([#28](https://github.com/streetsidesoftware/toolbox/issues/28)) ([e74d43e](https://github.com/streetsidesoftware/toolbox/commit/e74d43eebfba0f32a864e7f2cef2c2e75261b224))
* **test-each:** publish to npm ([#33](https://github.com/streetsidesoftware/toolbox/issues/33)) ([e98a320](https://github.com/streetsidesoftware/toolbox/commit/e98a3200b02358710c11af77712ae1fda4f29b15))


### Updates and Bug Fixes

* **markdown-toolkit:** drop the backslash escape for placeholders ([#49](https://github.com/streetsidesoftware/toolbox/issues/49)) ([eb495c2](https://github.com/streetsidesoftware/toolbox/commit/eb495c248994ab0afd28259d586527fc1503a33d))
* **markdown-toolkit:** keep a placeholder a template can't fill ([#51](https://github.com/streetsidesoftware/toolbox/issues/51)) ([0ca9329](https://github.com/streetsidesoftware/toolbox/commit/0ca9329cffbe527f4fbfcaba42ebc99a9a67684c))
* **markdown-toolkit:** rename the package from markdown-builders ([#37](https://github.com/streetsidesoftware/toolbox/issues/37)) ([2b59c0a](https://github.com/streetsidesoftware/toolbox/commit/2b59c0adf4f284fc383aa199f69110c3e8e3fffa))

## 1.0.0 (2026-10-24)


### Features

* **unindent:** publish to npm ([#15](https://github.com/streetsidesoftware/toolbox/issues/15)) ([5cb89ca](https://github.com/streetsidesoftware/toolbox/commit/5cb89ca99ff5724f16d5edff5befb65bb7000165))
