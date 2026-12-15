import type { LegalDocumentBody } from "./privacy";

export const TERMS_EFFECTIVE_DATE = "2026-12-15";
export const TERMS_LAST_UPDATED_DATE = "2026-12-15";

export const termsContent: Record<"en" | "zh", LegalDocumentBody> = {
  en: {
    effectiveDate: TERMS_EFFECTIVE_DATE,
    lastUpdatedDate: TERMS_LAST_UPDATED_DATE,
    body: `> **Summary**: UniClipboard (also known as **Unic**) is free, open-source software released under the GNU AGPL-3.0 license. These Terms govern your use of our official applications, websites, and optional hosted services such as Unic Cloud Hybrid Relay and Web Transfer.

## 1. Acceptance of Terms

These Terms of Service ("**Terms**") form a binding agreement between you and **UniClipboard** ("**Unic**", "**we**", "**us**", or "**our**"), maintained by **mkdir700**, governing your access to and use of:

- The UniClipboard / Unic applications on macOS, Windows, Linux, iOS, Android, and the \`unic\` CLI / \`unicd\` daemon (the "**Apps**");
- Optional cloud-assisted services we operate, including **Unic Cloud** accounts and official **Hybrid Relay** offline delivery (the "**Cloud Services**");
- Our websites at [uniclipboard.app](https://www.uniclipboard.app) and [try.uniclipboard.app](https://try.uniclipboard.app) (the "**Websites**", and together with the Apps and Cloud Services, the "**Services**").

By downloading, installing, accessing, or using the Services, you agree to these Terms and our [Privacy Policy](/privacy). If you do not agree, do not use the Services.

## 2. Open-Source License vs. Hosted Services

The UniClipboard source code is open-source software licensed under the **GNU Affero General Public License v3.0 (AGPL-3.0)**, available at [github.com/UniClipboard/UniClipboard](https://github.com/UniClipboard/UniClipboard). The browser-based Web Transfer demo also incorporates \`tailcat\`, which is licensed under the BSD-3-Clause license.

- **Your rights under open-source licenses**: Nothing in these Terms restricts or supersedes the rights granted to you under AGPL-3.0 or other applicable open-source licenses with respect to the source code.
- **Hosted services**: These Terms apply in addition to the open-source license whenever you use official hosted infrastructure operated by us (including our Websites, Unic Cloud authentication, Hybrid Relay, release feeds, and short-code signaling services).

## 3. Eligibility & Optional Unic Cloud Accounts

- **Age requirement**: You must be at least 13 years old (or the minimum legal age required in your jurisdiction) to use optional Unic Cloud accounts or submit information on our Websites.
- **No account required for core features**: Local clipboard management and direct peer-to-peer sync between paired devices work without an account.
- **Optional accounts & OAuth sign-in**: If you choose to sign in to Unic Cloud (including via third-party OAuth providers such as Google or GitHub), you agree to provide accurate account information and keep your credentials and paired devices secure. You are responsible for all activity occurring under your account and across devices you pair.
- **Device revocation**: If a paired device is lost or compromised, you should promptly remove or revoke it in UniClipboard Settings.

## 4. Acceptable Use

You agree to use the Services responsibly and in compliance with all applicable laws. When using our hosted Cloud Services, relays, or Websites, you must **not**:

- Use the Services to transmit, store, or distribute illegal content, malware, or material that infringes the intellectual property or privacy rights of others;
- Abuse, overload, or circumvent rate limits, quotas, or security controls on Hybrid Relay, short-code services, Web Transfer, or our APIs;
- Probe, scan, or attempt to gain unauthorized access to our servers, databases, or other users' accounts or sessions;
- Interfere with or disrupt the availability of the Services for other users, including via automated scraping or denial-of-service traffic.

We reserve the right to enforce reasonable technical limits (such as payload size caps, expiration windows, and rate limits) to keep hosted services reliable for everyone.

## 5. Your Content & End-to-End Encryption

- **Ownership**: You retain full ownership and all intellectual property rights in any text, images, files, folders, or other content ("**User Content**") you copy, sync, or transfer using UniClipboard. We claim no ownership over your User Content.
- **Limited technical license**: When you opt in to Hybrid Relay or use Web Transfer, you grant us only the narrow, temporary technical right to transmit and briefly hold encrypted ciphertext so it can be delivered to your intended recipient device.
- **Encryption & backup responsibility**: Because synced items and Web Transfer payloads are end-to-end encrypted, we cannot read, inspect, decrypt, or recover your clipboard contents or lost cryptographic keys. You are solely responsible for maintaining backups of important data and for safeguarding pairing codes, transfer links, and 6-digit pickup codes you generate.

## 6. Third-Party Plugins, Links & Services

- **Go & Lua plugins**: UniClipboard lets you install optional community or custom Go/Lua plugins. Third-party plugins are created by their respective authors and are not guaranteed or audited by us. You install and run third-party plugins at your own discretion and risk.
- **Third-party platforms**: Downloads, authentication, and sponsorships may rely on third-party platforms such as GitHub, Apple App Store / TestFlight, Google OAuth, npm, Homebrew, Snapcraft, or Afdian. Your use of those platforms is governed by their respective terms and privacy policies.

## 7. Free Software, Sponsorships & Future Paid Plans

- **Core software is free**: UniClipboard's core local workspace and P2P sync are free and open source.
- **Voluntary sponsorships**: You may voluntarily sponsor development via third-party platforms (such as GitHub Sponsors or Afdian). Sponsorships are voluntary contributions to support open-source maintenance and hosting costs and are governed by the respective payment platform's terms; except where required by applicable law, voluntary sponsorships are non-refundable.
- **Sponsor Wall**: If you submit a profile via a sponsor invite link, you grant us permission to display your submitted name, avatar, link, and note publicly on the Sponsor Wall and sponsor badges/SVGs. We may moderate or remove submissions that contain offensive, misleading, or unlawful content.
- **Future optional cloud tiers**: If we offer optional paid cloud or Pro plans in the future, pricing, billing intervals, and cancellation terms will be disclosed clearly before you purchase.

## 8. Intellectual Property & Trademarks

Excluding User Content and open-source code licensed under AGPL-3.0, the UniClipboard and Unic names, logos, website design, and visual assets are owned by **mkdir700** / UniClipboard. You may reference our name and logo accurately to describe or link to UniClipboard, but you may not misrepresent an official endorsement or distribute modified builds under the official brand in a way that misleads users.

## 9. Service Availability, Modifications & Termination

- **Best-effort hosted services**: Official hosted services (including Websites, Hybrid Relay, and Web Transfer) are provided on a best-effort basis. We may modify, rate-limit, update, suspend, or discontinue hosted features at any time, with reasonable notice where practical.
- **Termination by you**: You may stop using the Apps at any time and request deletion of your optional Unic Cloud account by emailing [hello@uniclipboard.app](mailto:hello@uniclipboard.app).
- **Suspension or termination by us**: We may suspend or terminate your access to hosted Cloud Services or Websites if you violate these Terms, abuse relay resources, or pose a security risk to other users.

## 10. Disclaimer of Warranties

TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, THE APPS, WEBSITES, AND CLOUD SERVICES ARE PROVIDED **"AS IS"** AND **"AS AVAILABLE"**, WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS, IMPLIED, OR STATUTORY, INCLUDING IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, AND NON-INFRINGEMENT. WE DO NOT WARRANT THAT THE SERVICES WILL BE UNINTERRUPTED, ERROR-FREE, OR FREE OF DATA LOSS.

## 11. Limitation of Liability

TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, IN NO EVENT SHALL UNICLIPBOARD, ITS MAINTAINER (MKDIR700), OR ITS CONTRIBUTORS BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, EXEMPLARY, OR PUNITIVE DAMAGES, OR ANY LOSS OF DATA, PROFITS, REVENUE, OR BUSINESS INTERRUPTION, ARISING OUT OF OR RELATED TO YOUR USE OF OR INABILITY TO USE THE SERVICES, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.

TO THE EXTENT LIABILITY CANNOT BE EXCLUDED UNDER APPLICABLE LAW, OUR TOTAL AGGREGATE LIABILITY FOR ALL CLAIMS ARISING OUT OF OR RELATING TO THE SERVICES SHALL NOT EXCEED THE GREATER OF (A) THE AMOUNT YOU PAID US FOR HOSTED CLOUD SERVICES IN THE TWELVE (12) MONTHS PRECEDING THE CLAIM, OR (B) USD $50.

Some jurisdictions do not allow the exclusion of certain warranties or limitation of certain liabilities; in those jurisdictions, our liability is limited to the fullest extent permitted by law.

## 12. Changes to These Terms

We may revise these Terms from time to time. When we do, we will update the "Last updated" date at the top of this page. Continued use of our hosted Services after revised Terms take effect constitutes your acceptance of the updated Terms. If you do not agree to the updated Terms, you must stop using the hosted Services.

## 13. General & Contact

- **Severability**: If any provision of these Terms is found unenforceable, the remaining provisions will remain in full force and effect.
- **No waiver**: Our failure to enforce any right or provision of these Terms does not waive that right or provision.
- **Contact**: For legal notices, account inquiries, or questions about these Terms, contact [hello@uniclipboard.app](mailto:hello@uniclipboard.app). For software bug reports and feature requests, please use [github.com/UniClipboard/UniClipboard/issues](https://github.com/UniClipboard/UniClipboard/issues).
`,
  },
  zh: {
    effectiveDate: TERMS_EFFECTIVE_DATE,
    lastUpdatedDate: TERMS_LAST_UPDATED_DATE,
    body: `> **核心摘要**：UniClipboard（简称 **Unic**）是遵循 GNU AGPL-3.0 协议发布的免费开源软件。本《服务条款》适用于你对官方客户端、网站以及 Unic Cloud 混合中转、网页快传等可选托管服务的使用。

## 1. 条款接受与适用范围

本《服务条款》（简称「**本条款**」）是你与由 **mkdir700** 维护的 **UniClipboard**（简称「**Unic**」或「**我们**」）之间具有约束力的协议，规范你访问和使用以下内容的行为：

- 面向 macOS、Windows、Linux、iOS、Android 的 UniClipboard / Unic 客户端，以及 \`unic\` 命令行工具与 \`unicd\` 后台服务（统称「**应用**」）；
- 由我们运营的可选云端辅助服务，包括 **Unic Cloud** 账号与官方 **混合中转（Hybrid Relay）** 离线送达服务（统称「**云服务**」）；
- 我们的官方网站 [uniclipboard.app](https://www.uniclipboard.app) 与网页传输站点 [try.uniclipboard.app](https://try.uniclipboard.app)（统称「**网站**」，与应用及云服务合称「**本服务**」）。

下载、安装、访问或使用本服务，即表示你同意受本条款及我们的[《隐私权政策》](/zh/privacy)约束。如不同意，请停止使用本服务。

## 2. 开源许可证与托管服务的关系

UniClipboard 源代码采用 **GNU Affero General Public License v3.0（AGPL-3.0）** 开源许可证发布，完整源码位于 [github.com/UniClipboard/UniClipboard](https://github.com/UniClipboard/UniClipboard)。网页快传演示还包含遵循 BSD-3-Clause 协议的 \`tailcat\` 组件。

- **开源协议赋予的权利**：本条款中的任何内容均不限制或取代 AGPL-3.0 或其他适用开源协议就源代码授予你的合法权利。
- **官方托管服务**：当你使用由我们运营的官方托管基础设施（包括网站、Unic Cloud 认证、混合中转、版本发布源及 6 位码信令服务）时，本条款将在开源协议之外同时适用。

## 3. 使用资格与可选 Unic Cloud 账号

- **年龄要求**：你须年满 13 周岁（或达到你所在司法辖区规定的最低法定同意年龄），方可使用可选的 Unic Cloud 账号或在网站提交信息。
- **核心功能免账号**：本地剪贴板管理以及已配对设备间的点对点直连同步均无需注册或登录账号。
- **可选账号与 OAuth 登录**：若你选择登录 Unic Cloud（包括通过 Google 或 GitHub 等第三方 OAuth 登录），你同意提供真实的账号信息并妥善保管你的登录凭据及已配对设备。你需对你账号下以及已配对设备上发生的所有活动负责。
- **设备吊销**：如已配对设备遗失或存在泄露风险，请立即在 UniClipboard 设置中移除该设备以撤销其同步权限。

## 4. 合理使用规范

你同意合法、负责任地使用本服务。在使用我们运营的云服务、中继节点或网站时，你**不得**：

- 传输、暂存或传播违法内容、恶意软件，或侵犯他人知识产权、隐私权及其他合法权益的内容；
- 滥用、过载或规避混合中转、6 位码服务、网页快传或 API 的速率限制、配额与安全策略；
- 探测、扫描或试图未经授权访问我们的服务器、数据库或其他用户的账号与会话；
- 通过自动化抓取、拒绝服务攻击等方式干扰或破坏其他用户对本服务的正常使用。

我们保留对托管服务实施合理技术限制（如单次传输体积上限、密文暂存时效及请求频率限制）的权利，以保障全体用户的稳定体验。

## 5. 用户内容与端到端加密

- **内容所有权**：你对你通过 UniClipboard 复制、同步或传输的所有文字、图片、文件、文件夹及其他内容（「**用户内容**」）保留全部所有权与知识产权。我们不对你的用户内容主张任何所有权。
- **有限技术许可**：当你主动启用混合中转或使用网页快传时，你仅授予我们为将加密密文送达你指定设备所必需的、临时且有限的技术传输与暂存权限。
- **加密与备份责任**：由于同步条目与网页快传载荷均采用端到端加密，我们无法读取、审查、解密或找回你的剪贴板内容或遗失的密钥。请自行做好重要数据的本地备份，并妥善保管你生成的配对码、传输链接与 6 位取件码。

## 6. 第三方插件、链接与平台服务

- **Go 与 Lua 插件**：UniClipboard 支持安装可选的社区或自定义 Go / Lua 插件。第三方插件由各自作者开发维护，我们不对其安全性、可用性或行为作出担保；你应自行审慎评估并承担安装与运行第三方插件的风险。
- **第三方平台**：软件分发、身份认证与赞助可能依托 GitHub、Apple App Store / TestFlight、Google OAuth、npm、Homebrew、Snapcraft 或爱发电等第三方平台，你对该等平台的使用受其各自条款与隐私政策约束。

## 7. 免费软件、自愿赞助与未来付费计划

- **核心软件免费开源**：UniClipboard 的本地工作台与 P2P 跨端同步核心功能免费且开源。
- **自愿赞助**：你可通过 GitHub Sponsors、爱发电等第三方平台自愿赞助项目开发。赞助属于支持开源维护与服务器支出的自愿赠与，受对应支付平台规则约束；除适用法律强制规定外，自愿赞助不予退款。
- **赞助墙展示**：若你通过赞助墙邀请链接提交展示资料，即授权我们在赞助墙及相关致谢徽章/SVG 中公开展示你提交的昵称、头像、链接与寄语。对于包含冒犯性、误导性或违法内容的提交，我们有权审核拒绝或移除。
- **未来可选云端付费方案**：若未来推出可选的付费云服务或 Pro 方案，我们会在你购买前清晰告知价格、计费周期与取消方式。

## 8. 知识产权与品牌标识

除用户内容及遵循 AGPL-3.0 协议的开源代码外，UniClipboard / Unic 名称、徽标、网站设计与视觉资产归 **mkdir700** / UniClipboard 所有。你可以准确提及我们的名称或链接以介绍 UniClipboard，但不得冒充官方背书，亦不得以误导用户的方式将自行修改后的构建版本冒用官方品牌分发。

## 9. 服务可用性、变更与终止

- **尽力而为的托管服务**：官方托管服务（包括网站、混合中转与网页快传）按「尽力而为」原则提供。我们可能根据运营需要随时调整、限流、更新、暂停或停止部分托管功能，并在可行情况下提前提供合理通知。
- **由你终止**：你可随时停止使用应用，并通过发送邮件至 [hello@uniclipboard.app](mailto:hello@uniclipboard.app) 申请删除可选的 Unic Cloud 账号。
- **由我们暂停或终止**：若你违反本条款、滥用中继资源或对其他用户及系统安全构成威胁，我们有权暂停或终止你对托管云服务或网站的访问权限。

## 10. 免责声明

在适用法律允许的最大范围内，应用、网站及云服务均按**「现状（AS IS）」**及**「现有（AS AVAILABLE）」**提供，不附带任何明示、默示或法定的保证，包括但不限于对适销性、特定用途适用性、所有权及不侵权的默示保证。我们不保证本服务永不中断、完全无错或绝不发生数据丢失。

## 11. 责任限制

在适用法律允许的最大范围内，在任何情况下，UniClipboard、项目维护者（mkdir700）及开源贡献者均不对因你使用或无法使用本服务而引起的任何间接、附带、特殊、后果性、惩罚性损害，或任何数据丢失、利润损失、收入损失或业务中断承担责任，即使事先已被告知可能发生此类损害。

如适用法律不允许完全免除责任，我们就与本服务相关的全部索赔所承担的累计赔偿责任总额，不超过以下两者中的较高者：（A）你在索赔发生前十二（12）个月内就托管云服务向我们实际支付的费用总额；或（B）50 美元（USD $50）。

部分司法辖区不允许排除特定保证或限制特定责任；在该等司法辖区，我们的责任将在法律允许的最大范围内予以限制。

## 12. 条款修订

我们可能会不时修订本条款。修订后，我们将在页面顶部更新「最后更新」日期。你在修订条款生效后继续使用我们的托管服务，即视为接受更新后的条款；如不同意更新内容，请停止使用相关托管服务。

## 13. 其他条款与联系方式

- **可分割性**：如本条款的任何条款被认定无效或不可执行，其余条款仍继续完全有效。
- **不弃权**：我们未行使或延迟行使本条款项下的任何权利，不构成对该权利的放弃。
- **联系方式**：涉及法律通知、账号问题或本条款相关咨询，请发送邮件至 [hello@uniclipboard.app](mailto:hello@uniclipboard.app)。软件缺陷反馈与功能建议，请前往 [github.com/UniClipboard/UniClipboard/issues](https://github.com/UniClipboard/UniClipboard/issues) 提交。
`,
  },
};
