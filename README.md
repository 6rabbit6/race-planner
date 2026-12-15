# 赛事编排工具 / Race Planner

**首个预览版 / Initial preview.**

面向小型轮滑、学校和社区赛事。输入匿名选手编号、项目和组别，输出号码布、均衡分组、组内道次和相对开赛时间。基础分组算法改编自 [龙辰赛事系统](https://github.com/6rabbit6/game/blob/34db89e3521081771124aafa7921dd6688b97c59/race-schedule.js)，其他功能为本草稿的独立简化实现，不是现有系统的替代版。

## 运行示例

使用 Node.js 18 或更新版本，无需安装第三方包。解压后在此目录执行：

- `node demo.mjs`：查看虚构参赛记录生成的赛程。
- `node --test planner.test.mjs`：运行自动化测试。

代码入口：`planMeet(entries, { capacity: 6, startBib: 101, intervalMinutes: 5 })`。参赛记录用 `athleteId`、`event`、`division`。同一个选手在多个项目保留同一号码布；项目及组别按输入首次出现顺序处理，不按成绩排道；若同一选手将连续出场，额外空出一场。空档不是安全或竞赛规则承诺。使用前由主办方按项目规程校核间隔、赛道和分组。此版不实现晋级、多场地、成绩发布或报名后台。

模拟例：同组别同项目有 9 位选手、每组最多 4 位时，编成 3 / 3 / 3，而不是 4 / 4 / 1。

## 许可证 / License

MIT，详见 [LICENSE](LICENSE)。示例完全使用虚构数据。不要把真实参赛记录或生产配置提交到这个仓库。

A dependency-free race planner for small sports, school, and community events. It produces bib numbers, balanced heats, lane assignments, and a simple running order from anonymous entries. Run `node demo.mjs` for a synthetic demo and `node --test planner.test.mjs` for the test suite.
