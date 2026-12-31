# Changelog

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.44...v0.1.45)

## 🐛 Bug Fixes

- **drivers**: stream Apple Health export, harden Renpho/Polar/Suunto ([44d56ad](https://github.com/stacksjs/ts-health/commit/44d56ad)) _(by Chris Breuer)_
- **drivers,glucose**: normalize units, TZ dates, Dexcom mmol/L, O(N) merge, and SSRF/timeouts ([ae3e6be](https://github.com/stacksjs/ts-health/commit/ae3e6be)) _(by Chris Breuer)_

## Contributors

- _Chris Breuer_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.43...v0.1.44)

## 🐛 Bug Fixes

- **coros**: read fitness and resting heart rate from the tools COROS kept ([5fe66e4](https://github.com/stacksjs/ts-health/commit/5fe66e4)) _(by Chris)_

## Contributors

- _Chris_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.42...v0.1.43)

## ✨ Features

- write completed exercises to Google Health ([7139a58](https://github.com/stacksjs/ts-health/commit/7139a58)) _(by Chris Breuer)_

## Contributors

- _Chris Breuer_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.41...v0.1.42)

## ✨ Features

- add the Google Health API driver ([a45f902](https://github.com/stacksjs/ts-health/commit/a45f902)) _(by Chris Breuer)_

## 💚 Continuous Integration

- name the Pantry publish token PANTRY_TOKEN ([8e6ec3d](https://github.com/stacksjs/ts-health/commit/8e6ec3d)) _(by Chris)_

## Contributors

- _Chris_
- _Chris Breuer_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.40...v0.1.41)

## 🐛 Bug Fixes

- **oura**: keep confirmed naps separate from main sleep ([1f1d6ba](https://github.com/stacksjs/ts-health/commit/1f1d6ba)) _(by Chris Breuer)_

## Contributors

- _Chris_
- _Chris Breuer_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.39...v0.1.40)

## 💚 Continuous Integration

- **release**: publish through Pantry like the other libraries ([ca3db4b](https://github.com/stacksjs/ts-health/commit/ca3db4b)) _(by Chris Breuer)_

## Contributors

- _Chris_
- _Chris Breuer_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.38...v0.1.39)

## 🐛 Bug Fixes

- type the COROS account data failure as DeviceCloudAccountError ([e8f14fd](https://github.com/stacksjs/ts-health/commit/e8f14fd)) _(by Chris Breuer)_

## Contributors

- _Chris_
- _Chris Breuer_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.37...v0.1.38)

## 🐛 Bug Fixes

- distinguish COROS data access failures from revoked OAuth ([f79b735](https://github.com/stacksjs/ts-health/commit/f79b735)) _(by Chris Breuer)_

## Contributors

- _Chris_
- _Chris Breuer_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.36...v0.1.37)

## 🐛 Bug Fixes

- recognize COROS account diagnostics before parsing health data ([32c06ff](https://github.com/stacksjs/ts-health/commit/32c06ff)) _(by Chris Breuer)_

## Contributors

- _Chris_
- _Chris Breuer_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.35...v0.1.36)

## 🐛 Bug Fixes

- preserve exercise assessment identities and formatted COROS labels ([5c389e7](https://github.com/stacksjs/ts-health/commit/5c389e7)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.36 ([3e1a75d](https://github.com/stacksjs/ts-health/commit/3e1a75d)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.34...v0.1.35)

## ✨ Features

- sync original Polar exercise fitness assessments ([e288982](https://github.com/stacksjs/ts-health/commit/e288982)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.35 ([ad2aa89](https://github.com/stacksjs/ts-health/commit/ad2aa89)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.33...v0.1.34)

## ✨ Features

- expose original COROS fitness and workload assessments ([a930228](https://github.com/stacksjs/ts-health/commit/a930228)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.34 ([c0ddecb](https://github.com/stacksjs/ts-health/commit/c0ddecb)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.32...v0.1.33)

## 🐛 Bug Fixes

- **whoop**: date workouts, nights and recoveries in the wearer's zone ([1a57322](https://github.com/stacksjs/ts-health/commit/1a57322)) _(by Chris <chrisbreuer93@gmail.com>)_
- **nightscout**: page through ranges longer than one response holds ([30a7fcc](https://github.com/stacksjs/ts-health/commit/30a7fcc)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.33 ([ce18918](https://github.com/stacksjs/ts-health/commit/ce18918)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.31...v0.1.32)

## 🐛 Bug Fixes

- **oura**: preserve absent oxygen measurements without failing imports ([38f0a62](https://github.com/stacksjs/ts-health/commit/38f0a62)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.32 ([b12ecb6](https://github.com/stacksjs/ts-health/commit/b12ecb6)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.30...v0.1.31)

## 🐛 Bug Fixes

- **oura**: respect provider datetime window limits ([3ffa9a9](https://github.com/stacksjs/ts-health/commit/3ffa9a9)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.31 ([8f69185](https://github.com/stacksjs/ts-health/commit/8f69185)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.29...v0.1.30)

## 🐛 Bug Fixes

- **oura**: include the separate resilience scope ([53beb51](https://github.com/stacksjs/ts-health/commit/53beb51)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.30 ([6e197a0](https://github.com/stacksjs/ts-health/commit/6e197a0)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.28...v0.1.29)

## 🐛 Bug Fixes

- **oura**: request ring configuration and battery access ([4c02764](https://github.com/stacksjs/ts-health/commit/4c02764)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.29 ([48698e8](https://github.com/stacksjs/ts-health/commit/48698e8)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.27...v0.1.28)

## ✨ Features

- **oura**: expose lossless pages for every collection ([0891d42](https://github.com/stacksjs/ts-health/commit/0891d42)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.28 ([517a5f9](https://github.com/stacksjs/ts-health/commit/517a5f9)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.26...v0.1.27)

## ✨ Features

- expose native Oura Bluetooth through zig-oura ([efae9ee](https://github.com/stacksjs/ts-health/commit/efae9ee)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.27 ([2751482](https://github.com/stacksjs/ts-health/commit/2751482)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.25...v0.1.26)

## 🐛 Bug Fixes

- **coros**: advertise supported daily sleep summaries ([8e80695](https://github.com/stacksjs/ts-health/commit/8e80695)) _(by Chris Breuer <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.26 ([f42a61b](https://github.com/stacksjs/ts-health/commit/f42a61b)) _(by Chris Breuer <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris Breuer <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.24...v0.1.25)

## 🐛 Bug Fixes

- carry no-content Garmin HRV days through history reads ([a3647fa](https://github.com/stacksjs/ts-health/commit/a3647fa)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.25 ([ccf3569](https://github.com/stacksjs/ts-health/commit/ccf3569)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.23...v0.1.24)

## 🐛 Bug Fixes

- retain original Garmin wellness observations for private archives ([96e0485](https://github.com/stacksjs/ts-health/commit/96e0485)) _(by Chris Breuer <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.24 ([818c582](https://github.com/stacksjs/ts-health/commit/818c582)) _(by Chris Breuer <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris Breuer <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.22...v0.1.23)

## 🐛 Bug Fixes

- preserve measured Garmin daily activity without calorie placeholders ([874cc70](https://github.com/stacksjs/ts-health/commit/874cc70)) _(by Chris Breuer <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.23 ([e19525a](https://github.com/stacksjs/ts-health/commit/e19525a)) _(by Chris Breuer <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris Breuer <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.21...v0.1.22)

## ✨ Features

- retain complete device observations and correct metric semantics ([4bde4df](https://github.com/stacksjs/ts-health/commit/4bde4df)) _(by Chris Breuer <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.22 ([7d54bb2](https://github.com/stacksjs/ts-health/commit/7d54bb2)) _(by Chris Breuer <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris Breuer <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.20...v0.1.21)

## ✨ Features

- **glucose**: merge readings, doses and carbs reported by two sources ([c49f095](https://github.com/stacksjs/ts-health/commit/c49f095)) _(by Chris <chrisbreuer93@gmail.com>)_

## 📝 Documentation

- reference-style link for the glucose guide ([fb36c2f](https://github.com/stacksjs/ts-health/commit/fb36c2f)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.21 ([cc0b4a8](https://github.com/stacksjs/ts-health/commit/cc0b4a8)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.19...v0.1.20)

## ✨ Features

- **glucose**: phone health samples and Apple Health exports ([9842b35](https://github.com/stacksjs/ts-health/commit/9842b35)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.20 ([7c064c1](https://github.com/stacksjs/ts-health/commit/7c064c1)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.18...v0.1.19)

## ✨ Features

- **glucose**: Dexcom, LibreLinkUp, Nightscout and Tidepool drivers with consensus CGM metrics ([eefaa0e](https://github.com/stacksjs/ts-health/commit/eefaa0e)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.19 ([c5f74e5](https://github.com/stacksjs/ts-health/commit/c5f74e5)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.17...v0.1.18)

## 🐛 Bug Fixes

- **coros**: publish concrete driver types and preserve daily calories ([f869310](https://github.com/stacksjs/ts-health/commit/f869310)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.18 ([e42ff18](https://github.com/stacksjs/ts-health/commit/e42ff18)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.16...v0.1.17)

## ✨ Features

- **coros**: add public MCP OAuth and health transport ([b16548c](https://github.com/stacksjs/ts-health/commit/b16548c)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.17 ([d84faca](https://github.com/stacksjs/ts-health/commit/d84faca)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.15...v0.1.16)

## ✨ Features

- **coros**: normalize daily data and support planned workout delivery ([7923b88](https://github.com/stacksjs/ts-health/commit/7923b88)) _(by Chris Breuer <chris@stacksjs.com>)_

## 🔧 Chores

- release v0.1.16 ([5b1e82a](https://github.com/stacksjs/ts-health/commit/5b1e82a)) _(by Chris Breuer <chris@stacksjs.com>)_

## Contributors

- _Chris Breuer <chris@stacksjs.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.14...v0.1.15)

## 📝 Documentation

- clarify live heart rate transports and broadcasts ([2605b01](https://github.com/stacksjs/ts-health/commit/2605b01)) _(by Chris Breuer <chris@stacksjs.com>)_

## 🔧 Chores

- release v0.1.15 ([11614c6](https://github.com/stacksjs/ts-health/commit/11614c6)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_
- _Chris Breuer <chris@stacksjs.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.13...v0.1.14)

## 🐛 Bug Fixes

- reject Eight Sleep controls when the selected Pod changes ([e7ff58e](https://github.com/stacksjs/ts-health/commit/e7ff58e)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.14 ([8ca1aa1](https://github.com/stacksjs/ts-health/commit/8ca1aa1)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.12...v0.1.13)

## ✨ Features

- integrate Eight Sleep reports and capability-aware Pod controls ([b0e85b0](https://github.com/stacksjs/ts-health/commit/b0e85b0)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.13 ([d11f704](https://github.com/stacksjs/ts-health/commit/d11f704)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.11...v0.1.12)

## ✨ Features

- read PureVis 2 sensor history over Bluetooth ([d2651f1](https://github.com/stacksjs/ts-health/commit/d2651f1)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.12 ([dcccd31](https://github.com/stacksjs/ts-health/commit/dcccd31)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.10...v0.1.11)

## 🐛 Bug Fixes

- preserve Apple Health driver type while composing LARQ imports ([31c6c7e](https://github.com/stacksjs/ts-health/commit/31c6c7e)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.11 ([eef8add](https://github.com/stacksjs/ts-health/commit/eef8add)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.9...v0.1.10)

## ✨ Features

- add LARQ PureVis 2 account and hydration support ([0610b68](https://github.com/stacksjs/ts-health/commit/0610b68)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.10 ([b49073d](https://github.com/stacksjs/ts-health/commit/b49073d)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.8...v0.1.9)

## 🐛 Bug Fixes

- declare each driver's type and provider as a literal ([8648886](https://github.com/stacksjs/ts-health/commit/8648886)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.9 ([162c04f](https://github.com/stacksjs/ts-health/commit/162c04f)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.7...v0.1.8)

## ✨ Features

- Polar, Suunto, COROS and Wahoo cloud drivers ([1782d99](https://github.com/stacksjs/ts-health/commit/1782d99)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.8 ([e01bac8](https://github.com/stacksjs/ts-health/commit/e01bac8)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.6...v0.1.7)

## 🐛 Bug Fixes

- filter Oura heart rate by start_datetime and end_datetime ([df3c068](https://github.com/stacksjs/ts-health/commit/df3c068)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.7 ([1df55a7](https://github.com/stacksjs/ts-health/commit/1df55a7)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.5...v0.1.6)

## 🐛 Bug Fixes

- include the ending day in Oura recovery feeds ([d8f69a5](https://github.com/stacksjs/ts-health/commit/d8f69a5)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.6 ([e4cdb75](https://github.com/stacksjs/ts-health/commit/e4cdb75)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.4...v0.1.5)

## 🐛 Bug Fixes

- expose accurate Oura daily recovery readings ([cf292c7](https://github.com/stacksjs/ts-health/commit/cf292c7)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.5 ([e208f5d](https://github.com/stacksjs/ts-health/commit/e208f5d)) _(by Chris <chrisbreuer93@gmail.com>)_
- rebuild health CLI with Oura recovery support ([2534124](https://github.com/stacksjs/ts-health/commit/2534124)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/ts-health/compare/v0.1.0...v0.1.1)

## 🐛 Bug Fixes

- **withings**: read a whole weight history, on the account's own days ([4f2af73](https://github.com/stacksjs/ts-health/commit/4f2af73)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.1.1 ([1bbbf96](https://github.com/stacksjs/ts-health/commit/1bbbf96)) _(by Chris <chrisbreuer93@gmail.com>)_
- run @stacksjs/logsmith, not the unrelated npm 'logsmith' ([8d4414b](https://github.com/stacksjs/ts-health/commit/8d4414b)) _(by Chris <chrisbreuer93@gmail.com>)_
- release through @stacksjs/bumpx, not the unrelated npm 'bumpx' ([9d03901](https://github.com/stacksjs/ts-health/commit/9d03901)) _(by Chris <chrisbreuer93@gmail.com>)_
- **deps**: move to TypeScript 7 ([5b9f75b](https://github.com/stacksjs/ts-health/commit/5b9f75b)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_
