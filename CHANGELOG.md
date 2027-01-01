# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.3.1](https://github.com/PMDevSolutions/Flavian/compare/v2.3.0...v2.3.1) (2026-12-31)


### Fixed

* **deps:** clear the open security alerts in the root lockfile ([7a5b19f](https://github.com/PMDevSolutions/Flavian/commit/7a5b19f2151007ced514fad6e439f3a94e1c94d0))
* **deps:** clear the open security alerts in the root lockfile ([4109fc2](https://github.com/PMDevSolutions/Flavian/commit/4109fc24373df72c014dedcd8c254fddb690039f)), closes [#247](https://github.com/PMDevSolutions/Flavian/issues/247)
* **phpcs:** flag unsanitized request input in all three rulesets ([59c7e3a](https://github.com/PMDevSolutions/Flavian/commit/59c7e3a447de7849ac16f58e93e4c758be96a3cb))
* **phpcs:** flag unsanitized request input in all three rulesets ([ee4771d](https://github.com/PMDevSolutions/Flavian/commit/ee4771d8e01f00fd3e6b32217a78752a230668a9)), closes [#226](https://github.com/PMDevSolutions/Flavian/issues/226)
* **phpcs:** update the plugin README template to match the starter plugin ([b2e0a78](https://github.com/PMDevSolutions/Flavian/commit/b2e0a78921615e8ba776f53fa04cf39bf9b8622b)), closes [#226](https://github.com/PMDevSolutions/Flavian/issues/226)

## [2.3.0](https://github.com/PMDevSolutions/Flavian/compare/v2.2.8...v2.3.0) (2026-12-25)


### Added

* **gui:** build identity from GUI_PRODUCT ([8a006ed](https://github.com/PMDevSolutions/Flavian/commit/8a006ed5b94d5a240abcda1569c832b726cd6fda))
* **gui:** declare QA artifacts per product ([108a500](https://github.com/PMDevSolutions/Flavian/commit/108a50079c55e48e45cce45f8d1cddc611c5ead0))
* **gui:** declare QA artifacts per product ([1e30758](https://github.com/PMDevSolutions/Flavian/commit/1e3075854aac7de93c249959f10fe3b139d7d2da))
* **gui:** pipeline inputs declared in the manifest ([2b128a5](https://github.com/PMDevSolutions/Flavian/commit/2b128a5a731a9fe4b5fa67be4763d532cfceb0a4))
* **gui:** pipeline inputs declared in the manifest ([01a2b17](https://github.com/PMDevSolutions/Flavian/commit/01a2b17e175b40986e992195bfca5424347de600))
* **gui:** port the Wix-site screen from Vespasian ([ca86fbf](https://github.com/PMDevSolutions/Flavian/commit/ca86fbf5b2a6e8c59a462431cc2fa8aca24921c9))
* **gui:** port the Wix-site screen from Vespasian ([2c0b59d](https://github.com/PMDevSolutions/Flavian/commit/2c0b59d9ceb37527d199d3ffd8b38aa99c283958))
* **gui:** product-neutral transport and build identity ([d4ef5f1](https://github.com/PMDevSolutions/Flavian/commit/d4ef5f1b223a12b42ca80a3dee268dfb2e2e6973))
* **gui:** render extra prerequisite steps from the manifest ([2753151](https://github.com/PMDevSolutions/Flavian/commit/2753151b9736cae4fdb188a75bfe6e41e0bfae3f))
* **gui:** render extra prerequisite steps from the manifest ([b893d62](https://github.com/PMDevSolutions/Flavian/commit/b893d62cf2c73b9cc031af6327e84ed4c603c83f))
* **gui:** run any manifest step through one IPC ([b45448c](https://github.com/PMDevSolutions/Flavian/commit/b45448c24cd31e164c96c9d665b64bf3a5137d79))
* **gui:** run any manifest step through one IPC ([c5f0508](https://github.com/PMDevSolutions/Flavian/commit/c5f0508a4616585f06767770f95625e4771cf141))
* **gui:** script-backed setup wizard driven by the manifest ([3a4fc41](https://github.com/PMDevSolutions/Flavian/commit/3a4fc41ef942c87bbb97a638ec360e9d5f795517))
* **gui:** script-backed setup wizard driven by the manifest ([10f017d](https://github.com/PMDevSolutions/Flavian/commit/10f017dccfa8e8d15f830e8642c616461246242c))


### Fixed

* **gui:** drop empty sole placeholders from command templates ([16270b7](https://github.com/PMDevSolutions/Flavian/commit/16270b71ae688fcfae8237649bbf0409d3a348bb))
* **gui:** drop empty sole placeholders from command templates ([4e7e451](https://github.com/PMDevSolutions/Flavian/commit/4e7e451bec96c43c5e66147df78928c6e9e80833))

## [2.2.8](https://github.com/PMDevSolutions/Flavian/compare/v2.2.7...v2.2.8) (2026-12-21)


### Fixed

* token slugs that WordPress rewrites or that collide with core classes ([bc9ed8c](https://github.com/PMDevSolutions/Flavian/commit/bc9ed8c56b3f4d61dafc0595f2df5f30676cdb53))
* token slugs that WordPress rewrites or that collide with core classes ([f8ef362](https://github.com/PMDevSolutions/Flavian/commit/f8ef362c4a17e88da7fc80683bf7c01a9640d143)), closes [#208](https://github.com/PMDevSolutions/Flavian/issues/208)

## [2.2.7](https://github.com/PMDevSolutions/Flavian/compare/v2.2.6...v2.2.7) (2026-12-21)


### Fixed

* **gui:** convert a Canva design without rewriting the project's .env ([1940327](https://github.com/PMDevSolutions/Flavian/commit/1940327a01a00fd2d250ab182bda13a18bd2fba8))
* **gui:** convert a Canva design without rewriting the project's .env ([81e6663](https://github.com/PMDevSolutions/Flavian/commit/81e66630cb65ad1c3d753306c667230c5240e2be))

## [2.2.6](https://github.com/PMDevSolutions/Flavian/compare/v2.2.5...v2.2.6) (2026-12-20)


### Fixed

* **ci:** make the theme validation checks and node test scripts able to fail ([06f6083](https://github.com/PMDevSolutions/Flavian/commit/06f6083f49cd05803a9dd0b6b239c142309eccd4))
* **ci:** name the WooCommerce version CI installs and reset the cart script budget ([e93993e](https://github.com/PMDevSolutions/Flavian/commit/e93993e50c9574de363e78cf854fa55b53f16aa5)), closes [#230](https://github.com/PMDevSolutions/Flavian/issues/230)
* **scripts:** make the block markup and token validators check what they claim ([3874827](https://github.com/PMDevSolutions/Flavian/commit/38748273d956c1e58b18ca8a9fd6e7de9a918a76)), closes [#225](https://github.com/PMDevSolutions/Flavian/issues/225)

## [2.2.5](https://github.com/PMDevSolutions/Flavian/compare/v2.2.4...v2.2.5) (2026-11-30)


### Fixed

* **scripts:** make check-prerequisites.sh read versions and finish its report ([050dc50](https://github.com/PMDevSolutions/Flavian/commit/050dc50a5337becbe294190569d816314bd06c69))
* **scripts:** make check-prerequisites.sh read versions and finish its report ([a493373](https://github.com/PMDevSolutions/Flavian/commit/a493373c7073ad8743f501520558151ba8029f32)), closes [#207](https://github.com/PMDevSolutions/Flavian/issues/207)

## [2.2.4](https://github.com/PMDevSolutions/Flavian/compare/v2.2.3...v2.2.4) (2026-11-27)


### Fixed

* clear catalog scanner false positives in install scripts ([3d3cba1](https://github.com/PMDevSolutions/Flavian/commit/3d3cba1cd49b5400b19f861f0b7e5c33700a6fc1))
* clear catalog scanner false positives in install scripts ([6c2613c](https://github.com/PMDevSolutions/Flavian/commit/6c2613c911975976505db3b2fa890cf87343893e))

## [2.2.3](https://github.com/PMDevSolutions/Flavian/compare/v2.2.2...v2.2.3) (2026-11-22)


### Fixed

* **canva:** make the Canva helper scripts work with macOS sed and keep button labels ([ac2f51a](https://github.com/PMDevSolutions/Flavian/commit/ac2f51a999050c4d787508f2abaf4790fe36d166))
* demo-readiness fixes from a macOS run (Canva and Figma scripts, validate-theme.sh, scan scripts, script modes, GUI log codes, PHPCS-clean starter) ([f5f66d8](https://github.com/PMDevSolutions/Flavian/commit/f5f66d897616350f4d87f97fd08a8091372a0be7))
* **figma:** use POSIX space classes in the Figma validators, matching the Canva fix ([99ced27](https://github.com/PMDevSolutions/Flavian/commit/99ced275ece12f2a80a08b7a3cec2419ce2bae90))
* **gui:** strip ANSI color codes from the log views ([fd00cbc](https://github.com/PMDevSolutions/Flavian/commit/fd00cbc537168869b84f7957c5f5a50e254596e8))
* **pipeline:** track an empty .claude/pipeline/ so first runs do not show an error ([10588e6](https://github.com/PMDevSolutions/Flavian/commit/10588e69ff65cc3ab972e77d55f5fdefeea8a47f))
* **plugin:** make the repo its own marketplace so the documented install works ([aaf6ce0](https://github.com/PMDevSolutions/Flavian/commit/aaf6ce083d3da78af3607249dc01fcfc3ccf4d60))
* **plugin:** make the repo its own marketplace so the documented install works ([a8d174a](https://github.com/PMDevSolutions/Flavian/commit/a8d174a962008c102649dc19bf436ebcde1095ed)), closes [#203](https://github.com/PMDevSolutions/Flavian/issues/203)
* **scripts:** track every shell script as executable ([889eece](https://github.com/PMDevSolutions/Flavian/commit/889eeceaae335499166b1c74dacc6cb9d2a19849))
* **templates:** make functions.php PHPCS-clean for the blank and Canva starters ([9b1484c](https://github.com/PMDevSolutions/Flavian/commit/9b1484c5626e0d2ad8bff00e9b177526830b188e))
* **validate-theme:** run every check and report real exit codes ([0db285d](https://github.com/PMDevSolutions/Flavian/commit/0db285d6e99274abc8d53f8d5a771b1ad5e6eaf5))
* **wordpress:** let security-scan.sh and check-performance.sh take paths ([e7e5689](https://github.com/PMDevSolutions/Flavian/commit/e7e5689e08cfefee260e3d5388b6909a8dd4076e))

## [2.2.2](https://github.com/PMDevSolutions/Flavian/compare/v2.2.1...v2.2.2) (2026-11-16)


### Fixed

* **agents:** read HAR files with a Node one-liner in performance-benchmarker ([f6275a2](https://github.com/PMDevSolutions/Flavian/commit/f6275a2dec7e1529feff630ade76c5b7be21fcff))
* HAR check in performance-benchmarker; Figma setup for Claude Desktop ([03af645](https://github.com/PMDevSolutions/Flavian/commit/03af6450f797b926ba2140a1df5be6bb2a8dc01f))

## [2.2.1](https://github.com/PMDevSolutions/Flavian/compare/v2.2.0...v2.2.1) (2026-11-08)


### Fixed

* **gui:** portable Canva converter, clearer prerequisites banner, executable script ([#191](https://github.com/PMDevSolutions/Flavian/issues/191)) ([dfbab1f](https://github.com/PMDevSolutions/Flavian/commit/dfbab1f6193b4c8827db78a85f8f8955f8c76ab4))
* **gui:** portable Canva converter, clearer prerequisites banner, executable script ([#191](https://github.com/PMDevSolutions/Flavian/issues/191)) ([c29059c](https://github.com/PMDevSolutions/Flavian/commit/c29059c00d9d3db941a933916b0080a1e780f467))

## [2.2.0](https://github.com/PMDevSolutions/Flavian/compare/v2.1.4...v2.2.0) (2026-11-08)


### Added

* **gui:** one manifest contract for Flavian, Aurelius and Vespasian ([#187](https://github.com/PMDevSolutions/Flavian/issues/187)) ([f073381](https://github.com/PMDevSolutions/Flavian/commit/f07338192879dea9dc2f190f4dd2f5da3adacfbb))

## [2.1.4](https://github.com/PMDevSolutions/Flavian/compare/v2.1.3...v2.1.4) (2026-11-08)


### Fixed

* **gui:** pin Ozone to X11 on Linux so Electron 42 stops segfaulting on Wayland ([#190](https://github.com/PMDevSolutions/Flavian/issues/190)) ([441d9af](https://github.com/PMDevSolutions/Flavian/commit/441d9af31e0f1ebb2969e723b36b418b9889a16a))
* **gui:** pin Ozone to X11 on Linux so Electron 42 stops segfaulting on Wayland ([#190](https://github.com/PMDevSolutions/Flavian/issues/190)) ([c82ccd9](https://github.com/PMDevSolutions/Flavian/commit/c82ccd98cfac459ea8e38eb25cbc5de371c47163))

## [2.1.3](https://github.com/PMDevSolutions/Flavian/compare/v2.1.2...v2.1.3) (2026-11-08)


### Fixed

* **deps:** upgrade @lhci/cli to 0.16 and pin minimatch 11 ([#169](https://github.com/PMDevSolutions/Flavian/issues/169)) ([92ea40f](https://github.com/PMDevSolutions/Flavian/commit/92ea40f4addc17a67859b4e48020c650a198ddcd))
* **deps:** upgrade @lhci/cli to 0.16 and pin minimatch 11 ([#169](https://github.com/PMDevSolutions/Flavian/issues/169)) ([d8f5afd](https://github.com/PMDevSolutions/Flavian/commit/d8f5afd35a085ef045b3d383d058ab57b97a3290))

## [2.1.2](https://github.com/PMDevSolutions/Flavian/compare/v2.1.1...v2.1.2) (2026-11-03)


### Fixed

* **deps:** override vulnerable transitive packages and move the pipeline to zod 4 ([093d2e4](https://github.com/PMDevSolutions/Flavian/commit/093d2e4e6e0f243a6ac74a69038dd297ca9d5cc2))

## [2.1.1](https://github.com/PMDevSolutions/Flavian/compare/v2.1.0...v2.1.1) (2026-11-03)


### Fixed

* **gui:** set linux.executableName so electron-builder 26 can build the AppImage ([933b514](https://github.com/PMDevSolutions/Flavian/commit/933b5141a073928ddff12153a6d7694a6948f00f))
* **gui:** set linux.executableName so electron-builder 26 can build the AppImage ([6e7ac94](https://github.com/PMDevSolutions/Flavian/commit/6e7ac94708cae6c744a94ff3ff0244c8c428a015)), closes [#168](https://github.com/PMDevSolutions/Flavian/issues/168)

## [2.1.0](https://github.com/PMDevSolutions/Flavian/compare/v2.0.1...v2.1.0) (2026-11-02)


### Added

* **claude-code:** rules, plugin packaging, fse-template-lanes workflow, evals ([7dac199](https://github.com/PMDevSolutions/Flavian/commit/7dac199c1f72fabf4e66b47698aa306889226680))
* **scripts:** add the Claude Code conformance and doc-count checks to CI ([72af899](https://github.com/PMDevSolutions/Flavian/commit/72af899220bb9df4c111418e62f8809d6cf05c7d))


### Fixed

* **hooks:** move hooks to the stdin JSON contract and add the deploy guard ([2494625](https://github.com/PMDevSolutions/Flavian/commit/2494625fd84f8415bf76b708963f2890a8cf71fd))
* **release:** keep release-please-config.json in its original formatting ([bab8c10](https://github.com/PMDevSolutions/Flavian/commit/bab8c107c060408112ba91872ace332cadae6706))

## [2.0.1](https://github.com/PMDevSolutions/Flavian/compare/v2.0.0...v2.0.1) (2026-10-23)


### Fixed

* **theme:** hold Cart block height on an empty cart to stop the CLS flake ([925c845](https://github.com/PMDevSolutions/Flavian/commit/925c845735038e535343c89ca45222ab808cca7a))
* **theme:** render the Cart and Checkout blocks on flavian-shop pages ([084c58e](https://github.com/PMDevSolutions/Flavian/commit/084c58ea1316a7fce60d9438080e834e8e6dee06))

## [2.0.0](https://github.com/PMDevSolutions/Flavian/compare/v1.12.1...v2.0.0) (2026-08-24)


### ⚠ BREAKING CHANGES

* Node.js >=22.12.0 is now required (was >=20.0.0). Node 20 is end-of-life and cannot install the electron-builder 26 toolchain.

### Fixed

* **deps:** resolve node-tar CVE-2026-23745 via electron-builder 26 bump ([66594f5](https://github.com/PMDevSolutions/Flavian/commit/66594f508d12df23d058d8ba7f0f33791e9b6810))
* **deps:** resolve node-tar CVE-2026-23745 via electron-builder 26 bump ([c84983b](https://github.com/PMDevSolutions/Flavian/commit/c84983b55a758608b16210cd927663cce73d5d0a)), closes [#157](https://github.com/PMDevSolutions/Flavian/issues/157)


### Build System

* raise Node.js baseline to &gt;=22.12.0 ([e844c61](https://github.com/PMDevSolutions/Flavian/commit/e844c6116bf90bbac82022f4fe7227391f6596e8))

## [1.12.1](https://github.com/PMDevSolutions/Flavian/compare/v1.12.0...v1.12.1) (2026-08-24)


### Fixed

* **theme:** resolve Lighthouse a11y failures in flavian-shop markup ([a80e1b6](https://github.com/PMDevSolutions/Flavian/commit/a80e1b60ac579ad29920be77e58243785a389e63)), closes [#125](https://github.com/PMDevSolutions/Flavian/issues/125)

## [1.12.0](https://github.com/PMDevSolutions/Flavian/compare/v1.11.0...v1.12.0) (2026-06-24)


### Added

* **pipeline:** add asset-staging stage and repair [#152](https://github.com/PMDevSolutions/Flavian/issues/152) merge fallout ([26c6c72](https://github.com/PMDevSolutions/Flavian/commit/26c6c723992d43107203c988a3436d7827ec281c))
* **pipeline:** add asset-staging stage and repair [#152](https://github.com/PMDevSolutions/Flavian/issues/152) merge fallout ([3d84d5f](https://github.com/PMDevSolutions/Flavian/commit/3d84d5f80a4ace6d7195de2c09acf82d1ec8265b)), closes [#154](https://github.com/PMDevSolutions/Flavian/issues/154)
* **pipeline:** add IDML/PDF ingest stage to the build pipeline ([9a9ed9a](https://github.com/PMDevSolutions/Flavian/commit/9a9ed9aabf396fd563f7d5d8fbcdec2341159031))
* **pipeline:** add IDML/PDF ingest stage to the build pipeline ([93a5c96](https://github.com/PMDevSolutions/Flavian/commit/93a5c9651854f42a9e98cf46c7e622d2194caeb4)), closes [#117](https://github.com/PMDevSolutions/Flavian/issues/117)

## [1.11.0](https://github.com/PMDevSolutions/Flavian/compare/v1.10.0...v1.11.0) (2026-06-22)


### Added

* **gui:** introduce product-manifest seam ([038f03b](https://github.com/PMDevSolutions/Flavian/commit/038f03b8d11cb78a7c9c43050f4fb538b9a2d9be))
* **gui:** introduce product-manifest seam ([3059c2f](https://github.com/PMDevSolutions/Flavian/commit/3059c2fc139f716008320696e85b8822c1ca5931))


### Fixed

* **pipeline:** treat bare "-" as stdin sentinel in generate-theme, map-tokens, and flavian indesign ([a8b67d5](https://github.com/PMDevSolutions/Flavian/commit/a8b67d59438bce76f623cb637f8d311f34d83586))
* **pipeline:** treat bare "-" as stdin sentinel in generate-theme, map-tokens, and flavian indesign ([a6cd778](https://github.com/PMDevSolutions/Flavian/commit/a6cd7781049fd79d40f9ac1250af3394b11a064f)), closes [#148](https://github.com/PMDevSolutions/Flavian/issues/148)

## [1.10.0](https://github.com/PMDevSolutions/Flavian/compare/v1.9.0...v1.10.0) (2026-06-21)


### Added

* **pipeline:** add format-detecting ingest stage with content extraction ([082f75d](https://github.com/PMDevSolutions/Flavian/commit/082f75d45dc8fe8e4049cbcb619e527f75ca6dde))
* **pipeline:** add format-detecting ingest stage with content extraction ([086d757](https://github.com/PMDevSolutions/Flavian/commit/086d75788854fd321e50734e57cfc7e65ae8a5de))

## [1.9.0](https://github.com/PMDevSolutions/Flavian/compare/v1.8.0...v1.9.0) (2026-06-21)


### Added

* **theme:** add SEO metadata (meta, OG, Twitter, JSON-LD) via wp_head ([#116](https://github.com/PMDevSolutions/Flavian/issues/116)) ([137d9ae](https://github.com/PMDevSolutions/Flavian/commit/137d9aef9ce61ce81471d6693c768aed6bb5ccc8))
* **theme:** add SEO metadata (meta, OG, Twitter, JSON-LD) via wp_head ([#116](https://github.com/PMDevSolutions/Flavian/issues/116)) ([1872a4f](https://github.com/PMDevSolutions/Flavian/commit/1872a4fee875ceba01cbad4e11d3f5ebaaac4318))

## [1.8.0](https://github.com/PMDevSolutions/Flavian/compare/v1.7.0...v1.8.0) (2026-06-21)


### Added

* **multisite:** cache the network recent-posts aggregation ([#115](https://github.com/PMDevSolutions/Flavian/issues/115)) ([f8537d8](https://github.com/PMDevSolutions/Flavian/commit/f8537d8cbbacb8fcc8fa0d88845ceba91fe228c7))
* **multisite:** cache the network recent-posts aggregation ([#115](https://github.com/PMDevSolutions/Flavian/issues/115)) ([0ee30fb](https://github.com/PMDevSolutions/Flavian/commit/0ee30fbb7fc64235d23dbf0ee110044c01094b16))

## [1.7.0](https://github.com/PMDevSolutions/Flavian/compare/v1.6.0...v1.7.0) (2026-06-21)


### Added

* **multisite:** per-site config isolation for headless settings ([#114](https://github.com/PMDevSolutions/Flavian/issues/114)) ([092f9e8](https://github.com/PMDevSolutions/Flavian/commit/092f9e885cb79b6e9c83416576a0c3497c65e57d))
* **multisite:** per-site config isolation for headless settings ([#114](https://github.com/PMDevSolutions/Flavian/issues/114)) ([7d7dbc3](https://github.com/PMDevSolutions/Flavian/commit/7d7dbc374453b1b32fca56b571185c64ce2b2451))

## [1.6.0](https://github.com/PMDevSolutions/Flavian/compare/v1.5.0...v1.6.0) (2026-06-21)


### Added

* **gui:** activate action, design-vs-result, troubleshooting links ([#105](https://github.com/PMDevSolutions/Flavian/issues/105)) ([b1fd016](https://github.com/PMDevSolutions/Flavian/commit/b1fd01666a0181fb5cd7b7287f6c4314fe422e66))
* **gui:** close conversion-progress & visual-QA gaps ([#105](https://github.com/PMDevSolutions/Flavian/issues/105)) ([dd95ace](https://github.com/PMDevSolutions/Flavian/commit/dd95acea6490be5b0a98bbacdde8421a36557df1))
* **gui:** close Docker-controls gaps ([#104](https://github.com/PMDevSolutions/Flavian/issues/104)) ([9449b44](https://github.com/PMDevSolutions/Flavian/commit/9449b44151c7919f3c259fb8887ce2a6747c00d0))
* **gui:** close packaging, release & docs gaps ([#106](https://github.com/PMDevSolutions/Flavian/issues/106)) ([f51cb1f](https://github.com/PMDevSolutions/Flavian/commit/f51cb1f77c5e32dedb30ec94d8ebff627c58562e))
* **gui:** close pipeline-selection gaps ([#103](https://github.com/PMDevSolutions/Flavian/issues/103)) ([7230020](https://github.com/PMDevSolutions/Flavian/commit/72300200ab33fa2d36be2af79c40c98ea5f3e4ca))
* **gui:** docker quick links, first-run guidance, actionable errors ([#104](https://github.com/PMDevSolutions/Flavian/issues/104)) ([06bfc67](https://github.com/PMDevSolutions/Flavian/commit/06bfc67f2f2361c8ec6ff62d25d0ffe4ca9ae9f2))
* **gui:** native pickers + Figma validation for pipeline selection ([#103](https://github.com/PMDevSolutions/Flavian/issues/103)) ([cbb636e](https://github.com/PMDevSolutions/Flavian/commit/cbb636e183e06cb035b3dd5eccc2fa67772ccefa))
* **gui:** release CI, packaged smoke test, and release-please versioning ([#106](https://github.com/PMDevSolutions/Flavian/issues/106)) ([400c1b3](https://github.com/PMDevSolutions/Flavian/commit/400c1b364e04495d62d09ddf44774356278acf07))

## [1.5.0](https://github.com/PMDevSolutions/Flavian/compare/v1.4.0...v1.5.0) (2026-06-21)


### Added

* cross-platform desktop GUI for the design→WordPress workflow ([#100](https://github.com/PMDevSolutions/Flavian/issues/100)) ([d4d45c6](https://github.com/PMDevSolutions/Flavian/commit/d4d45c6678aeebc240d8fc646cccde73e7495091))
* **gui:** add "Open project folder" picker so the installed app finds a project ([#100](https://github.com/PMDevSolutions/Flavian/issues/100)) ([c14052d](https://github.com/PMDevSolutions/Flavian/commit/c14052d6f73d42e935395d3b025d1400ed31089c))
* **gui:** add design-to-WordPress pipeline selection ([#100](https://github.com/PMDevSolutions/Flavian/issues/100)) ([4ca314c](https://github.com/PMDevSolutions/Flavian/commit/4ca314c72ea4dbc1dcb92366d70fce24ce8835a6))
* **gui:** add desktop GUI shell and orchestration core ([#100](https://github.com/PMDevSolutions/Flavian/issues/100)) ([4e84d07](https://github.com/PMDevSolutions/Flavian/commit/4e84d07432b53fb76eba7778477aa6a324c20311))
* **gui:** add Docker WordPress controls ([#100](https://github.com/PMDevSolutions/Flavian/issues/100)) ([20506cc](https://github.com/PMDevSolutions/Flavian/commit/20506ccd4c82f003444b66774dfda39b58b5b115))
* **gui:** add setup wizard screen wrapping the init flow ([#100](https://github.com/PMDevSolutions/Flavian/issues/100)) ([f7adc47](https://github.com/PMDevSolutions/Flavian/commit/f7adc479ffb67574645c0bfda570ed0634e05e47))
* **gui:** add visual-QA review view + QA runners ([#100](https://github.com/PMDevSolutions/Flavian/issues/100)) ([fcf3f00](https://github.com/PMDevSolutions/Flavian/commit/fcf3f0031272df0db0d6b737392af610e4e4c5bf))
* **gui:** finalize packaging, project-dir resolution, and docs ([#100](https://github.com/PMDevSolutions/Flavian/issues/100)) ([4e35274](https://github.com/PMDevSolutions/Flavian/commit/4e35274a4092825909078ae01d44493c3268ee0b))


### Fixed

* **gui:** build an unsigned installer so packaging works on stock Windows ([#100](https://github.com/PMDevSolutions/Flavian/issues/100)) ([b912644](https://github.com/PMDevSolutions/Flavian/commit/b9126445a1c946fa3249df404367d537a9fe5954))

## [1.4.0](https://github.com/PMDevSolutions/Flavian/compare/v1.3.0...v1.4.0) (2026-06-20)


### Added

* **init:** add non-interactive Canva flags to the setup wizard ([1a42bfd](https://github.com/PMDevSolutions/Flavian/commit/1a42bfdee819ad0128edfd689b23be5987e06f38)), closes [#87](https://github.com/PMDevSolutions/Flavian/issues/87)
* **init:** non-interactive Canva flags for the setup wizard ([e290b9d](https://github.com/PMDevSolutions/Flavian/commit/e290b9da244487a54041717bca6b25a7acc5edc9))

## [1.3.0](https://github.com/PMDevSolutions/Flavian/compare/v1.2.1...v1.3.0) (2026-06-07)


### Added

* **init:** add --multisite flag to the project init wizard ([b82f142](https://github.com/PMDevSolutions/Flavian/commit/b82f14296d4c8c5d54d772a934eedf3c86ffc95a))
* **init:** add --multisite flag to the project init wizard ([d5f6dfd](https://github.com/PMDevSolutions/Flavian/commit/d5f6dfd3a9890dabc4cbb55c32c6fc91055d1721)), closes [#83](https://github.com/PMDevSolutions/Flavian/issues/83)

## [1.2.1](https://github.com/PMDevSolutions/Flavian/compare/v1.2.0...v1.2.1) (2026-06-07)


### Fixed

* **deps:** patch tmp, uuid & cookie advisories via pnpm overrides ([f21d0be](https://github.com/PMDevSolutions/Flavian/commit/f21d0be9c489f0e417d80545a4848bf80c2810af))
* **deps:** patch tmp, uuid & cookie advisories via pnpm overrides ([43127d5](https://github.com/PMDevSolutions/Flavian/commit/43127d59428a8cb742f986091c07e3f0dfa331bb))

## [1.2.0](https://github.com/PMDevSolutions/Flavian/compare/v1.1.0...v1.2.0) (2026-06-07)


### Added

* add headless WordPress + Next.js frontend scaffold ([74e57b9](https://github.com/PMDevSolutions/Flavian/commit/74e57b95148193cacc8bcae99f3fce52d3ea256c))
* add headless WordPress + Next.js frontend scaffold ([#22](https://github.com/PMDevSolutions/Flavian/issues/22)) ([09e680f](https://github.com/PMDevSolutions/Flavian/commit/09e680fe4e98f1c31086c0e083579b4178ec681b))
* add plugin scaffold generator with flavian-starter reference plugin ([d8f0335](https://github.com/PMDevSolutions/Flavian/commit/d8f03351f160c99269bb99168c82ffc6a8576804))
* add plugin scaffold generator with flavian-starter reference plugin ([53f98fd](https://github.com/PMDevSolutions/Flavian/commit/53f98fdace49152a73b8f92ca49ef243453ea008)), closes [#19](https://github.com/PMDevSolutions/Flavian/issues/19)
* add WordPress multisite (subdirectory) network support ([9b354f1](https://github.com/PMDevSolutions/Flavian/commit/9b354f145e5a5ba930f791173b995cd5ff8be005))
* add WordPress multisite (subdirectory) network support ([#23](https://github.com/PMDevSolutions/Flavian/issues/23)) ([2324c83](https://github.com/PMDevSolutions/Flavian/commit/2324c83c144af83af909ec79129ce23423564f8a))
* **blocks:** add Gutenberg custom block scaffolder ([f9a9b53](https://github.com/PMDevSolutions/Flavian/commit/f9a9b53506f3d16d9141dfe14bf8ecf79009dcb8))
* **blocks:** Gutenberg custom block scaffolder (v2.0.0) ([56cf28d](https://github.com/PMDevSolutions/Flavian/commit/56cf28de398d85887b88d0a5fbff0ae4070e71cf))
* enforce performance budgets in CI via Lighthouse CI ([08327ee](https://github.com/PMDevSolutions/Flavian/commit/08327ee96dbec8843eedc18b47e526e739a179b8))
* enforce performance budgets in CI via Lighthouse CI ([c54a708](https://github.com/PMDevSolutions/Flavian/commit/c54a7086633728e4cb87097c5feb046359c5d68c)), closes [#20](https://github.com/PMDevSolutions/Flavian/issues/20)
* **headless:** headless WordPress / REST API starter — CI smoke test + CORS hardening ([0a30eaf](https://github.com/PMDevSolutions/Flavian/commit/0a30eafaca4fc8fac0bfd000eae08af5feb14915))
* **init:** add .env generator ([#21](https://github.com/PMDevSolutions/Flavian/issues/21)) ([dc48133](https://github.com/PMDevSolutions/Flavian/commit/dc48133ea74f44ca88628700dfa38fffd5893e2f))
* **init:** add blank FSE theme template for wizard ([#21](https://github.com/PMDevSolutions/Flavian/issues/21)) ([d414421](https://github.com/PMDevSolutions/Flavian/commit/d414421a2014c10fe21e6c98a1d2a54430e899ae))
* **init:** add default resolver for non-interactive mode ([#21](https://github.com/PMDevSolutions/Flavian/issues/21)) ([73a9a23](https://github.com/PMDevSolutions/Flavian/commit/73a9a23294af62c816e89d3176a3d06feaf24899))
* **init:** add git initialisation generator ([#21](https://github.com/PMDevSolutions/Flavian/issues/21)) ([17122e4](https://github.com/PMDevSolutions/Flavian/commit/17122e439a6b0a341e3ebfbb37c99e41687cd5a9))
* **init:** add main wizard orchestrator and prompt flow ([#21](https://github.com/PMDevSolutions/Flavian/issues/21)) ([427b47f](https://github.com/PMDevSolutions/Flavian/commit/427b47f7c703e479c5f41a5576a5d6c65153ad0b))
* **init:** add project name validator ([#21](https://github.com/PMDevSolutions/Flavian/issues/21)) ([b337dbd](https://github.com/PMDevSolutions/Flavian/commit/b337dbd5de1d231d048a541367d8cb565dcfbc74))
* **init:** add slugify/titleCase helpers ([#21](https://github.com/PMDevSolutions/Flavian/issues/21)) ([9aeac2c](https://github.com/PMDevSolutions/Flavian/commit/9aeac2c5c1e8e2eca541104ad99209449648f756))
* **init:** add static scaffold verifier ([#21](https://github.com/PMDevSolutions/Flavian/issues/21)) ([d29d757](https://github.com/PMDevSolutions/Flavian/commit/d29d757cf0f832c8e10c217b488e7ae0c8c42017))
* **init:** add theme generator with 4 starters ([#21](https://github.com/PMDevSolutions/Flavian/issues/21)) ([25d853f](https://github.com/PMDevSolutions/Flavian/commit/25d853f407b7aea907965c067bdc1ced836a9322))
* **init:** add token substitution helper ([#21](https://github.com/PMDevSolutions/Flavian/issues/21)) ([78f6c25](https://github.com/PMDevSolutions/Flavian/commit/78f6c25bc83eb2a72c52cd1114e717497f394413))
* **init:** stage WooCommerce post-install hook when requested ([#21](https://github.com/PMDevSolutions/Flavian/issues/21)) ([e5ce037](https://github.com/PMDevSolutions/Flavian/commit/e5ce0376ceee53cd1d794e612887830923107ac0))
* **init:** wire composer post-create-project-cmd to wizard ([#21](https://github.com/PMDevSolutions/Flavian/issues/21)) ([b13d173](https://github.com/PMDevSolutions/Flavian/commit/b13d1736cd7596caee435a16276bd2f6f3b8c07c))
* integrate visual regression testing for theme changes ([0c72a59](https://github.com/PMDevSolutions/Flavian/commit/0c72a5969d27ab9638fcc04e156ee783b00f3dd3))
* integrate visual regression testing for theme changes ([cc31bea](https://github.com/PMDevSolutions/Flavian/commit/cc31beaa39731f9b3f7ed5bbeb06b258932a34e9)), closes [#18](https://github.com/PMDevSolutions/Flavian/issues/18)
* interactive CLI setup wizard ([#21](https://github.com/PMDevSolutions/Flavian/issues/21)) ([467db30](https://github.com/PMDevSolutions/Flavian/commit/467db309549e87a0bf4036a0e20a83a7f439cae3))
* **pipeline:** add IDML parser and intermediate representation ([#62](https://github.com/PMDevSolutions/Flavian/issues/62)) ([ccfbbab](https://github.com/PMDevSolutions/Flavian/commit/ccfbbab0367e7f5b70a53f24ee7be2a8f296cf85))
* **pipeline:** add map-tokens CLI ([04df136](https://github.com/PMDevSolutions/Flavian/commit/04df136f274332a3f61697c49206b05f68120cb1))
* **pipeline:** add optional raw components to IR Color ([8b1d7cd](https://github.com/PMDevSolutions/Flavian/commit/8b1d7cd97f3a370318730c99f3ee09354a14b5ef))
* **pipeline:** add PDF fallback parser and layout reconstruction ([#63](https://github.com/PMDevSolutions/Flavian/issues/63)) ([38f4b64](https://github.com/PMDevSolutions/Flavian/commit/38f4b64dba623ea0b7ffe17c2b72efe87d895e57))
* **pipeline:** add PDF fallback parser and layout reconstruction ([#63](https://github.com/PMDevSolutions/Flavian/issues/63)) ([4491672](https://github.com/PMDevSolutions/Flavian/commit/4491672297d6cd8f62f425d365854abae94c3f20))
* **pipeline:** assemble, deep-merge, and validate theme.json partials ([cbcc0d7](https://github.com/PMDevSolutions/Flavian/commit/cbcc0d7f6c2e85124464c844326104230a921efb))
* **pipeline:** centralized color module with CMYK/LAB to sRGB conversion ([60c4b32](https://github.com/PMDevSolutions/Flavian/commit/60c4b327ff86febadccbd53973243ce08ba6252e))
* **pipeline:** cluster paragraph styles into a theme.json typography scale ([1e9a146](https://github.com/PMDevSolutions/Flavian/commit/1e9a14609a6ca7ecd3cc8be0d140fe2ce0070df1))
* **pipeline:** derive a quantized spacing scale from IR geometry ([4a0c3b6](https://github.com/PMDevSolutions/Flavian/commit/4a0c3b644ee00b96174645b0640275f7beb96c6b))
* **pipeline:** emit Style Dictionary (DTCG) design tokens ([8148933](https://github.com/PMDevSolutions/Flavian/commit/81489330f5ebdb49c4d57917933ec572bb454d24))
* **pipeline:** generate FSE themes from the InDesign IR ([#65](https://github.com/PMDevSolutions/Flavian/issues/65)) ([549320e](https://github.com/PMDevSolutions/Flavian/commit/549320e8c04b46292d0e784890fcbab2589175df))
* **pipeline:** IDML parser and intermediate representation ([f970fc5](https://github.com/PMDevSolutions/Flavian/commit/f970fc52724465a536a80fc29da0d88cd9ed260c))
* **pipeline:** InDesign as a first-class Flavian workflow — agent, skill, CLI, docs ([#66](https://github.com/PMDevSolutions/Flavian/issues/66)) ([ed82f68](https://github.com/PMDevSolutions/Flavian/commit/ed82f68449ddb69775eb726e4e9f5b05d0b3cde2))
* **pipeline:** InDesign IR to WordPress design token mapper ([#64](https://github.com/PMDevSolutions/Flavian/issues/64)) ([b1fe980](https://github.com/PMDevSolutions/Flavian/commit/b1fe98081034a8f110ca8b054656f51fcd4c1c6b))
* **pipeline:** InDesign output generator — FSE patterns, templates & theme.json writer ([#65](https://github.com/PMDevSolutions/Flavian/issues/65)) ([d7586bd](https://github.com/PMDevSolutions/Flavian/commit/d7586bd1535e5747a755449f3675b9e7b159d208))
* **pipeline:** map IDML swatches to a deduped theme.json color palette ([7603ea5](https://github.com/PMDevSolutions/Flavian/commit/7603ea5b773e67faa164a4f3bd4a15ba7cf8b4fa))
* **pipeline:** map InDesign fonts to web families with a fallback table ([bdf9460](https://github.com/PMDevSolutions/Flavian/commit/bdf946007bffdcfa1cccd0e8b06f9bf7ebfb5ed7))
* **pipeline:** mapTokens orchestrator producing theme.json, tokens, and report ([d3bf245](https://github.com/PMDevSolutions/Flavian/commit/d3bf245233ee6f16333da8ee34bb48a3852202ba))
* **pipeline:** populate raw color components and fix LAB swatch conversion ([e7dea54](https://github.com/PMDevSolutions/Flavian/commit/e7dea546813a5591160053accc5aabacbf1ec400))
* **pipeline:** ship InDesign as a first-class Flavian workflow ([#66](https://github.com/PMDevSolutions/Flavian/issues/66)) ([db77ab9](https://github.com/PMDevSolutions/Flavian/commit/db77ab962d406607398c34f616ce31881a8702eb))


### Fixed

* **canva-e2e:** deploy golden theme through Docker, not host bind mount ([480c52b](https://github.com/PMDevSolutions/Flavian/commit/480c52baaaee37de0531ccfa70d19db3709bf1e7))
* **canva-e2e:** treat block-markup validator as advisory, not a gate ([5672c03](https://github.com/PMDevSolutions/Flavian/commit/5672c0357c3d948eb64687c39d0a870859baf72b))
* **docker:** libzip4 → libzip5 for Debian trixie base ([8becc60](https://github.com/PMDevSolutions/Flavian/commit/8becc608795f403ff50a1a34696823fc7b50efcb))
* **headless:** gate REST API CORS to the configured frontend origin ([b7f72e3](https://github.com/PMDevSolutions/Flavian/commit/b7f72e389c53e67ee01b33524f59997e196ff335))
* make scaffold-plugin output PHPUnit-green and PHPCS-clean ([76ac979](https://github.com/PMDevSolutions/Flavian/commit/76ac979925b62003ada55b9f907705655ad30bdc)), closes [#19](https://github.com/PMDevSolutions/Flavian/issues/19)

## [Unreleased]

### Added

- MCP server setup guide for Claude Desktop (`docs/mcp-setup.md`)
- Docker troubleshooting guide covering 15 common problems (`docs/docker-troubleshooting.md`)
- 27 cross-domain agents (meta/ops, business, marketing/social, engineering)
- 6 PostToolUse hooks (post-build-qa, pre-commit-guard, coverage-check, dark-mode-reminder, bundle-guard, mutation-test)
- 4 quality scripts (visual-diff, check-responsive, check-dark-mode, check-dead-code)
- Bug report and feature request issue templates

### Changed

- Renamed project from CC-WP-Template to Flavian across entire codebase

### Removed

- Bundled Twenty Twenty-Five theme and all references

### Fixed

- Theme validation workflow now passes on PRs that don't touch themes/plugins

## [1.1.0] - 2026-05-07

### Added

- Canva-to-WordPress conversion pipeline: Canva FSE converter agent, autonomous Canva-to-FSE workflow skill, HTML-to-block converter, CSS export parser with design token extraction, and shared validation scripts (#8, #33)
- Agent configuration validation: validation script, CI dry-run wrapper, GitHub Actions workflow, and bats-core test framework (#13, #37, #38)
- Block pattern library with starter templates: hero sections, feature grids, testimonials, CTAs, pricing tiers, and bonus patterns (newsletter signup, FAQ accordion), plus FSE templates/parts and SVG previews (#12, #36)
- Security audit agent with dependency vulnerability scanning, severity-rated report generator, and auto GitHub issue creation for critical findings (#10, #34)
- Optimized Docker image build time with layer caching (#11, #35)
- PHPCS CI workflow with inline PR annotations (#6, #31)
- Automated test coverage for the Figma-to-WordPress pipeline (90 BATS tests) (#7)
- FSE theme structure validation tests for required files (#45, #58)
- Unit tests for `rgb_to_hex()` color conversion in `parse-canva-export.sh` (#44, #57)
- Environment variable validation script that warns about default passwords (#46, #50)
- WooCommerce support in the block-theme scaffold (#60)
- Remote deployment agent for staging and production (#59)
- Contributor Covenant Code of Conduct, pull request template, and issue template config with discussions link
- Expanded `CONTRIBUTING.md` with development setup and PR guidelines (#47, #48)

### Changed

- Improved error messages in `parse-canva-export.sh` with script identification (#40, #53)
- Reconciled agent, skill, and plugin counts across documentation
- Added `@since` version tags to all block pattern file headers (#42, #52)
- Added PHPDoc comment block to `flavian_enqueue_fonts()` (#39, #49)

### Fixed

- Theme existence validation in `activate_theme()` in `wordpress-local.sh` (#43, #56)
- Env-validation script no longer blocks startup if `.env` is missing

## [1.0.0] - 2026-03-16

### Added

- **Core template structure** with root-level `themes/`, `plugins/`, and `mu-plugins/` directories (not nested under `wp-content/`)
- **Claude Code integration** with `CLAUDE.md` project instructions for WordPress development
- **`.mcp.json` configuration** for Figma Desktop MCP, Figma Remote MCP, and Playwright MCP servers
- **MCP validation script** (`scripts/check-mcp.sh`) to verify all MCP server connectivity

#### Figma-to-WordPress FSE Pipeline

- Autonomous Figma-to-FSE conversion workflow skill
- Design system extraction (colors, typography, spacing) into `theme.json`
- FSE template generation using WordPress blocks
- Pattern-first architecture for images (PHP patterns, not inline HTML)
- Attribute-level validation for Figma-to-FSE conversion (Phase 3)
- Mandatory asset identification and visual verification step
- Example FSE theme (Ancient Baltimore Lodge #234) demonstrating the pipeline

#### Agents (20 WordPress-focused)

- `frontend-developer` - FSE block patterns and theme templates
- `plugin-developer` - Custom post types, REST API, Gutenberg blocks
- `test-writer-fixer` - PHPUnit/Pest test writing and fixing
- `ui-designer` - FSE block theme layouts and design systems
- `figma-fse-converter` - Figma design to FSE theme conversion
- `wp-environment-manager` - Docker, WP-CLI, environment troubleshooting
- `content-seeder` - WordPress demo content generation
- `block-markup-validator` - Block comment syntax and attribute validation
- `theme-token-auditor` - Design token compliance auditing
- `seo-schema-agent` - SEO and structured data auditing
- `accessibility-auditor` - WCAG 2.1 AA compliance
- `visual-qa-agent` - Visual regression testing
- `asset-cataloger` - Theme image asset mapping
- `migration-specialist` - WordPress/PHP version upgrades
- `performance-benchmarker` - Performance testing and profiling
- `api-tester` - API testing including load and contract tests
- `backend-architect` - Server-side design and WordPress plugin architecture
- `brand-guardian` - Visual consistency and brand assets
- `tool-evaluator` - Development tool assessment
- `docusaurus-expert` - Documentation site management

#### Skills (8 WordPress-specific)

- FSE block theme development
- Block pattern creation
- WordPress security hardening
- WP-CLI workflows
- WordPress testing workflows
- WordPress internationalization (i18n/l10n)
- WordPress hook integration
- Visual QA verification

#### Hooks and Validation

- Project-level theme location validation hook (prevents files in `wp-content/`)
- Theme token audit hook script
- Block markup validation hook script
- Content seeder verification hook script
- WP environment manager status check hook
- Block markup and token audit hooks for `figma-fse-converter`

#### WordPress Development Scripts

- `setup-phpcs.sh` - PHP CodeSniffer with WordPress standards
- `check-coding-standards.sh` - WordPress coding standards checker
- `security-scan.sh` - Security vulnerability scanner
- `check-performance.sh` - Performance checker
- `check-prerequisites.sh` - Development environment prerequisites checker
- `setup-playwright.sh` - Playwright browser installation

#### Documentation

- Quick start guide (`docs/QUICK-START.md`)
- Prerequisites checklist (`docs/PREREQUISITES.md`)
- MCP troubleshooting guide (`docs/MCP-TROUBLESHOOTING.md`)
- General troubleshooting guide (`docs/TROUBLESHOOTING.md`)
- Common failures and fixes (`docs/COMMON-FAILURES-FIXES.md`)
- End-to-end validation procedures (`docs/E2E-VALIDATION.md`)
- Figma-to-WordPress documentation (`docs/figma-to-wordpress/`)
- Custom agents guide (`.claude/CUSTOM-AGENTS-GUIDE.md`)
- Agent naming disambiguation guide (`.claude/AGENT-NAMING-GUIDE.md`)
- Skills catalog (`.claude/skills/README.md`)
- Plugins reference (`.claude/PLUGINS-REFERENCE.md`)
- `SECURITY.md` with vulnerability reporting policy
- `LICENSE` (MIT)

#### Infrastructure

- Comprehensive `.gitignore` for WordPress development
- GitHub Actions theme validation workflow
- 5 Claude Code plugins (episodic-memory, commit-commands, php-lsp, superpowers, ai-taskmaster)
- Cross-browser testing support via Playwright MCP
- Docker-based local WordPress development environment (`LOCAL-DEVELOPMENT.md`)

[Unreleased]: https://github.com/PMDevSolutions/Flavian/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/PMDevSolutions/Flavian/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/PMDevSolutions/Flavian/releases/tag/v1.0.0
