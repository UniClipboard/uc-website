export type LegalDocumentBody = {
  effectiveDate: string;
  lastUpdatedDate: string;
  body: string;
};

export const PRIVACY_EFFECTIVE_DATE = "2026-12-15";
export const PRIVACY_LAST_UPDATED_DATE = "2026-12-15";

export const privacyContent: Record<"en" | "zh", LegalDocumentBody> = {
  en: {
    effectiveDate: PRIVACY_EFFECTIVE_DATE,
    lastUpdatedDate: PRIVACY_LAST_UPDATED_DATE,
    body: `> **Summary**: UniClipboard (also known as **Unic**) is local-first and end-to-end encrypted. You can use local clipboard history and peer-to-peer sync across your devices without creating an account. Clipboard content, file paths, and device addresses are never written to our logs, and we never sell your personal data.

## 1. Who We Are & Scope

This Privacy Policy explains how **UniClipboard** ("**Unic**", "**we**", "**us**", or "**our**"), an open-source project maintained by **mkdir700**, collects, uses, stores, and protects information when you use:

- The UniClipboard / Unic applications on macOS, Windows, Linux, iOS, Android, and the \`unic\` CLI / \`unicd\` background service (collectively, the "**Apps**");
- Optional cloud-assisted features such as **Unic Cloud** and official **Hybrid Relay** offline delivery;
- Our websites at [uniclipboard.app](https://www.uniclipboard.app) and [try.uniclipboard.app](https://try.uniclipboard.app) (including the browser-based Web Transfer tool, collectively the "**Websites**").

If you have any questions about this Privacy Policy or your data, contact us at [hello@uniclipboard.app](mailto:hello@uniclipboard.app).

## 2. Information We Do Not Collect

By design, UniClipboard minimizes data collection:

- **No mandatory account**: Core local clipboard history, Quick Panel search, auto-tagging, plugins, and direct peer-to-peer (P2P) sync between paired devices require no registration, email address, or phone number.
- **No readable clipboard content on our servers**: Your clipboard history (text, rich text, images, files, folders, tags, and favorites) is stored locally on your devices. Synced payloads are end-to-end encrypted before leaving your device.
- **Zero-log privacy in the Apps**: Clipboard content, file paths, and device addresses are never written to diagnostic or server logs.
- **No sale of data & no advertising**: We do not sell, rent, or trade your personal information, and we do not serve behavioral advertising.

## 3. Data Handled by the Apps & Optional Unic Cloud

| Feature / Surface | Data Processed | Purpose | Storage & Retention |
| --- | --- | --- | --- |
| **Local Clipboard History** | Copied text, rich text, images, files, metadata, and tags | Searchable clipboard workspace on your device | Stored strictly on your device; default 30-day retention (configurable to 7 days, forever, or cleared anytime) |
| **Direct P2P Sync** | End-to-end encrypted payloads & device public keys / pairing fingerprints | Real-time sync between explicitly paired devices | Exchanged directly between your devices; revoking a device immediately terminates access |
| **Optional Unic Cloud Account** | Account identifier, email address, display name, and avatar (e.g., from Google or GitHub OAuth) | Authenticating your optional Unic Cloud session and associating your authorized devices | Retained while your Unic Cloud account is active; deleted upon account deletion request |
| **Optional Hybrid Relay (Offline Delivery)** | End-to-end encrypted ciphertext blobs and routing metadata (device IDs, expiration timestamps) | Temporarily holding encrypted items so offline paired devices receive them when back online | Stored only as unreadable ciphertext until delivered or automatically expired |
| **6-Digit Pickup & Web Transfer** | End-to-end encrypted stream, ephemeral pickup code, and temporary signaling metadata | One-off transfer without pairing devices | Ephemeral; connection keys live in memory or the URL fragment (\`#...\`) and are never sent to our servers |
| **Optional Anonymous Diagnostics** | Aggregated app version, OS version, crash stack traces, and basic error counters (no clipboard content, file paths, or device addresses) | Fixing crashes and improving app stability | Disabled anytime in **Settings**; retained only as long as needed for debugging |

### Link Previews & User-Installed Plugins

- **Link previews**: If automatic link preview fetching is enabled, your device connects directly to the copied URL's destination website to retrieve its page title or summary metadata. Those requests originate from your device, not from our servers.
- **Go / Lua plugins**: If you install optional community or custom Go/Lua plugins from Settings or manually, those plugins run locally under your control. Review a plugin's source code or documentation before installing it, as third-party plugins may interact with external services according to their own behavior.

## 4. Google OAuth & Third-Party Sign-In Data

Signing in to **Unic Cloud** is completely optional. If you choose to sign in using **Google** (or another OAuth provider such as GitHub):

- **Data accessed**: We request only basic identity scopes (\`openid\`, \`email\`, and \`profile\`) to receive your Google account identifier, email address, display name, and profile picture URL. We do **not** request access to your Google Drive, Gmail, Calendar, Contacts, or any other sensitive or restricted Google Workspace data.
- **How we use Google user data**: Strictly to create, authenticate, and manage your optional Unic Cloud account and link your own devices for Hybrid Relay.
- **No prohibited uses**: We never sell Google user data, never share it with data brokers or advertisers, and never use it to train generalized artificial intelligence or machine learning models.
- **Google API Services User Data Policy**: UniClipboard's use and transfer to any other app of information received from Google APIs will adhere to the [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), including the **Limited Use** requirements.
- **Revoking access**: You can revoke UniClipboard's access at any time from your [Google Account Third-Party Connections](https://myaccount.google.com/permissions) page, sign out within the app, or request full deletion of your Unic Cloud account by emailing [hello@uniclipboard.app](mailto:hello@uniclipboard.app).

## 5. Information Collected on Our Websites

When you browse [uniclipboard.app](https://www.uniclipboard.app) or use [try.uniclipboard.app](https://try.uniclipboard.app):

- **Operational server logs**: Our hosting infrastructure processes standard HTTP request metadata (such as IP address, user agent, requested path, and timestamp) strictly for security, rate limiting, and abuse prevention.
- **Website analytics**: Our marketing website may use Google Analytics 4 (GA4) to understand aggregate page views and documentation reach. On the Web Transfer page (\`/try\` and \`try.uniclipboard.app\`), connection secrets are stored solely in the URL fragment (\`#...\`), captured into memory and stripped from the URL before analytics scripts initialize, and pages enforce \`Referrer-Policy: no-referrer\`.
- **Voluntary Sponsor Wall submissions**: If you sponsor UniClipboard and voluntarily submit a profile via a single-use invite link, we store the display name, optional homepage URL, optional GitHub handle, optional avatar, and short note you choose to publish on the public Sponsor Wall.
- **Support & beta inquiries**: If you email [hello@uniclipboard.app](mailto:hello@uniclipboard.app) or join an optional beta signup list (such as iOS beta notifications), we use your email address solely to respond to your inquiry or send the requested invitation.

## 6. How We Share Information

We do not sell your personal information. We share limited data only in the following circumstances:

- **Infrastructure & service providers**: Trusted hosting, CDN, relay, and analytics providers that process data solely on our behalf to operate the Websites and optional Unic Cloud / Hybrid Relay infrastructure (and for public relays used by the \`tailcat\` Web Transfer demo, which only see encrypted traffic).
- **Public information you choose to submit**: Sponsor Wall profiles that you explicitly submit for public display.
- **Legal compliance & safety**: If required to do so by applicable law, valid legal process, or to protect the security and integrity of our services and users.

## 7. Data Security

We protect data using technical and organizational safeguards aligned with UniClipboard's open-source design:

- End-to-end encryption for synced clipboard payloads and Web Transfer streams;
- Explicit 6-digit pairing codes with cryptographic fingerprint verification before any device can join your sync group;
- Local key storage backed by your operating system's credential store / keyring where supported;
- HTTPS / TLS encryption for all website, API, OAuth, and relay transport connections;
- Open-source code published at [github.com/UniClipboard/UniClipboard](https://github.com/UniClipboard/UniClipboard) so anyone can independently audit how UniClipboard handles data.

No method of electronic transmission or storage is 100% immune to risk, so please keep your devices, operating system, and paired device list secure.

## 8. Data Retention & Deletion

- **On-device data**: Controlled entirely by you. Adjust retention in Settings or uninstall/delete the local data directory at any time.
- **Hybrid Relay ciphertext**: Deleted promptly upon delivery to your paired devices or automatically purged after its short delivery window expires.
- **Unic Cloud account data**: Retained only while your optional account remains active. Email [hello@uniclipboard.app](mailto:hello@uniclipboard.app) from your account email to request complete account deletion; we process verified deletion requests within 30 days.
- **Sponsor Wall & support records**: You may request updates or removal of your Sponsor Wall entry or support emails at any time by contacting [hello@uniclipboard.app](mailto:hello@uniclipboard.app).

## 9. Your Privacy Rights

Depending on your jurisdiction (including the EEA/UK under GDPR, California under CCPA/CPRA, and Mainland China under PIPL), you may have the right to:

- Access and receive a copy of the personal data we hold about you;
- Request correction of inaccurate personal data;
- Request deletion ("right to be forgotten") of your account and personal data;
- Withdraw consent (such as disabling optional diagnostics or disconnecting Google OAuth) at any time;
- Object to or restrict certain processing activities, or lodge a complaint with your local data protection authority.

To exercise any of these rights, email [hello@uniclipboard.app](mailto:hello@uniclipboard.app). We will not discriminate against you for exercising your privacy rights.

## 10. International Data Transfers

UniClipboard is maintained independently and serves users worldwide. If you opt in to Unic Cloud, Hybrid Relay, or interact with our Websites, your limited account or connection metadata may be processed on servers located outside your country or region, with appropriate technical safeguards (including end-to-end encryption for synced content and TLS in transit).

## 11. Children's Privacy

UniClipboard is not directed to children under the age of 13 (or the minimum age required to consent to data processing in your jurisdiction, such as 16 in parts of the EEA). We do not knowingly collect personal information from children. If you believe a child has provided personal data to us, contact [hello@uniclipboard.app](mailto:hello@uniclipboard.app) and we will promptly delete it.

## 12. Changes to This Privacy Policy

We may update this Privacy Policy from time to time to reflect changes in our software, optional cloud features, or applicable laws. When we make changes, we will update the "Last updated" date at the top of this page. For material changes affecting optional Unic Cloud accounts, we will provide reasonable notice via the website or application.

## 13. Contact Us

If you have questions, privacy requests, or security reports:

- **Email**: [hello@uniclipboard.app](mailto:hello@uniclipboard.app)
- **Maintainer**: mkdir700
- **Source code & security audits**: [github.com/UniClipboard/UniClipboard](https://github.com/UniClipboard/UniClipboard)
`,
  },
  zh: {
    effectiveDate: PRIVACY_EFFECTIVE_DATE,
    lastUpdatedDate: PRIVACY_LAST_UPDATED_DATE,
    body: `> **核心摘要**：UniClipboard（简称 **Unic**）坚持本地优先与端到端加密原则。你无需注册或登录任何账号即可使用本地剪贴板历史和设备间点对点（P2P）同步。剪贴板内容、文件路径和设备地址绝不写入日志，我们也不会出售你的任何个人数据。

## 1. 关于我们与适用范围

本《隐私权政策》说明由 **mkdir700** 维护的开源项目 **UniClipboard**（简称「**Unic**」或「**我们**」）在你使用以下产品与服务时，如何收集、使用、存储和保护相关信息：

- 面向 macOS、Windows、Linux、iOS、Android 的 UniClipboard / Unic 客户端，以及 \`unic\` 命令行工具与 \`unicd\` 后台服务（统称「**应用**」）；
- 可选的云端辅助功能，包括 **Unic Cloud** 账号与官方 **混合中转（Hybrid Relay）** 离线送达服务；
- 我们的官方网站 [uniclipboard.app](https://www.uniclipboard.app) 与网页传输站点 [try.uniclipboard.app](https://try.uniclipboard.app)（统称「**网站**」）。

如对本政策或个人数据有任何疑问，请发送邮件至 [hello@uniclipboard.app](mailto:hello@uniclipboard.app)。

## 2. 我们不收集的信息

从架构设计起，UniClipboard 即遵循数据最小化原则：

- **无需强制账号**：本地剪贴板历史、快捷面板搜索、自动标签、插件扩展以及已配对设备间的端到端直连同步均无需注册、邮箱或手机号。
- **服务器无法读取剪贴板明文**：你的剪贴板历史（文字、富文本、图片、文件、文件夹、标签与收藏）仅存储在你自己的设备上；跨设备同步载荷在离开设备前即已完成端到端加密。
- **应用零日志隐私承诺**：剪贴板内容、文件路径与设备地址绝不写入诊断日志或服务端日志。
- **绝不出售数据、无广告追踪**：我们不出售、出租或交易你的个人信息，也不投放基于用户画像的广告。

## 3. 应用与可选 Unic Cloud 处理的数据

| 功能 / 场景 | 处理的数据 | 用途 | 存储与保留期限 |
| --- | --- | --- | --- |
| **本地剪贴板历史** | 复制的文字、富文本、图片、文件、元数据与标签 | 在本机提供毫秒级搜索与整理工作台 | 仅存于你的本地设备；默认保留 30 天（可改为 7 天 / 永久，或随时手动清空） |
| **端到端直连同步（P2P）** | 端到端加密后的同步数据、设备公钥与配对指纹 | 在经你明确批准的设备间实时同步 | 仅在你的设备间点对点交换；移除设备后访问权限立即失效 |
| **可选 Unic Cloud 账号** | 账号标识符、电子邮箱、展示名称与头像（如通过 Google 或 GitHub OAuth 获取） | 验证可选的 Unic Cloud 登录会话并关联你授权的设备 | 仅在你的 Unic Cloud 账号存续期间保留；申请注销后删除 |
| **可选混合中转（离线送达）** | 端到端加密密文数据块及必要路由元数据（设备 ID、过期时间戳） | 当目标设备离线时暂存加密条目，待其上线后送达 | 仅以服务器无法解密的密文形式短暂暂存，送达后或到期自动清除 |
| **6 位取件码与网页快传** | 端到端加密传输流、一次性 6 位取件码及临时信令元数据 | 免配对的一次性跨设备传输 | 阅后即焚 / 临时会话；网页版连接密钥仅存在于内存或 URL 片段（\`#...\`）中，永不发往服务器 |
| **可选匿名诊断** | 聚合的应用版本、系统版本、崩溃堆栈与基础错误计数（不含任何剪贴板内容、文件路径或设备地址） | 定位崩溃并提升应用稳定性 | 可随时在「**设置**」中关闭；仅保留至故障排查所需期限 |

### 链接预览与用户安装的插件

- **链接预览**：若开启自动获取链接预览卡片，你的设备会直接向所复制网址的目标站点发起请求以获取页面标题或摘要，该请求由你的设备直接发出，不经由我们的服务器。
- **Go / Lua 插件**：你通过设置页或手动安装的社区 / 自定义 Go 或 Lua 插件均在你的本地环境运行。请在安装第三方插件前审阅其源码或说明，第三方插件可能会按其自身逻辑访问外部网络。

## 4. Google OAuth 与第三方登录数据说明

登录 **Unic Cloud** 完全为可选项。若你选择使用 **Google**（或 GitHub 等其他 OAuth 服务商）登录：

- **访问的数据范围**：我们仅请求基础身份认证权限（\`openid\`、\`email\`、\`profile\`），用于获取你的 Google 账号唯一标识符、电子邮箱地址、显示名称及头像链接。我们**不会**请求访问你的 Google 云端硬盘（Drive）、Gmail、日历、通讯录或任何其他敏感/受限的 Google Workspace 数据。
- **数据用途**：严格限定于创建、认证和管理你的可选 Unic Cloud 账号，以及为你的自有设备提供混合中转关联服务。
- **禁止用途**：我们绝不出售 Google 用户数据，绝不向数据经纪商或广告商共享，也绝不将其用于训练通用人工智能或机器学习模型。
- **遵守 Google API 服务用户数据政策**：UniClipboard 对从 Google API 获取的信息的使用及向任何其他应用的传输，均将严格遵守 [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy)（Google API 服务用户数据政策），包括其中的 **Limited Use（限制使用）** 要求。
- **撤销授权与删除**：你可随时前往 [Google 账号第三方应用权限管理页面](https://myaccount.google.com/permissions) 撤销对 UniClipboard 的授权、在应用内退出登录，或发送邮件至 [hello@uniclipboard.app](mailto:hello@uniclipboard.app) 申请彻底删除你的 Unic Cloud 账号及相关数据。

## 5. 网站收集的信息

当你访问 [uniclipboard.app](https://www.uniclipboard.app) 或使用 [try.uniclipboard.app](https://try.uniclipboard.app) 时：

- **运维与安全日志**：托管基础设施会记录标准的 HTTP 请求元数据（如 IP 地址、浏览器标识、访问路径与时间戳），仅用于保障服务安全、限流与防止滥用。
- **网站访问统计**：官网可能启用 Google Analytics 4（GA4）以统计聚合页面访问量与文档阅读情况。在网页传输页面（\`/try\` 及 \`try.uniclipboard.app\`）中，连接密钥仅保存在 URL 片段（\`#...\`）里，并在统计脚本初始化前即提取至内存并从地址栏清除，同时页面强制启用 \`Referrer-Policy: no-referrer\`。
- **自愿提交的赞助墙资料**：如果你赞助了 UniClipboard 并自愿通过一次性邀请链接填写赞助墙资料，我们会保存你选择公开展示的昵称、可选主页链接、可选 GitHub 用户名、头像及一句话致谢。
- **邮件支持与测试报名**：如果你向 [hello@uniclipboard.app](mailto:hello@uniclipboard.app) 发送邮件，或主动填写可选的测试版报名表单（如 iOS 测试通知），你的邮箱仅用于回复你的咨询或发送对应邀请。

## 6. 信息共享方式

我们绝不出售你的个人信息，仅在以下有限情形下共享必要数据：

- **基础设施与服务提供商**：受托协助运维网站、CDN、中继节点与基础统计的托管服务商，仅在提供服务所需范围内处理数据（网页快传演示使用的 \`tailcat\` 公共中继也仅转发端到端加密流量）。
- **你主动选择公开的信息**：你通过赞助墙表单明确同意公开展示的个人资料。
- **法律要求与安全防护**：依据适用法律法规、有效司法程序的要求，或为保护用户与服务的安全完整所必需时。

## 7. 数据安全措施

我们结合 UniClipboard 的开源架构采取多层次技术与管理保护措施：

- 同步载荷与网页传输流全程采用端到端加密；
- 设备配对须通过 6 位配对码并核对双方加密指纹、由用户手动批准后方可生效；
- 本地密钥在支持的平台上优先托管于操作系统密钥链（Keyring / Keychain）；
- 所有网站、API、OAuth 认证与中继传输均采用 HTTPS / TLS 加密；
- 核心代码已在 [github.com/UniClipboard/UniClipboard](https://github.com/UniClipboard/UniClipboard) 开源，接受任何人独立审计。

请注意，任何电子传输或存储方式都无法保证绝对无风险，请妥善保管你的设备、系统权限及已配对设备列表。

## 8. 数据保留与删除

- **本地设备数据**：完全由你自主控制。你可在设置中调整保留天数、随时一键清空历史，或卸载应用并删除本地数据目录。
- **混合中转密文**：在成功送达目标设备后即删除，或在短暂的离线暂存窗口过期后自动清除。
- **Unic Cloud 账号数据**：仅在你的可选账号处于启用状态时保留。如需彻底删除账号及相关数据，请使用注册邮箱发送邮件至 [hello@uniclipboard.app](mailto:hello@uniclipboard.app)，我们将在核验后 30 日内完成删除。
- **赞助墙与邮件记录**：你可随时联系 [hello@uniclipboard.app](mailto:hello@uniclipboard.app) 请求修改或移除赞助墙展示信息或历史邮件记录。

## 9. 你的隐私权利

根据你所在司法辖区的适用法律（包括欧盟/英国 GDPR、美国加州 CCPA/CPRA 及中国《个人信息保护法》PIPL），你享有以下权利：

- 查询并获取我们所持有的你的个人数据副本；
- 请求更正不准确的个人数据；
- 请求删除你的账号及个人数据；
- 随时撤回授权同意（例如在设置中关闭匿名诊断，或撤销 Google OAuth 授权）；
- 反对或限制特定数据处理活动，或向当地数据保护监管机构提出申诉。

如需行使上述权利，请发送邮件至 [hello@uniclipboard.app](mailto:hello@uniclipboard.app)。我们不会因你行使隐私权利而对你采取任何歧视性对待。

## 10. 跨境数据传输

UniClipboard 由独立开发者维护并面向全球用户提供服务。如果你主动选择使用 Unic Cloud、混合中转或访问我们的网站，有限的账号或连接元数据可能会在你所在国家/地区以外的服务器上处理；我们将通过端到端加密与传输层加密等技术手段持续保障数据安全。

## 11. 未成年人保护

UniClipboard 并非面向 13 周岁以下儿童（或你所在司法辖区规定的最低数字同意年龄，如部分欧洲地区为 16 周岁）设计。我们不会在知情的情况下收集儿童的个人信息。如你认为未成年人向我们提供了个人信息，请联系 [hello@uniclipboard.app](mailto:hello@uniclipboard.app)，我们将尽快删除。

## 12. 隐私权政策的更新

我们可能会随软件功能、可选云服务或法律法规的变化适时更新本政策。更新时，我们会在页面顶部注明最新的「最后更新」日期；如涉及影响可选 Unic Cloud 账号的重大变更，我们将通过网站或应用提供合理通知。

## 13. 联系我们

如有任何隐私疑问、数据删除请求或安全漏洞反馈，请通过以下方式联系我们：

- **电子邮箱**：[hello@uniclipboard.app](mailto:hello@uniclipboard.app)
- **项目维护者**：mkdir700
- **开源仓库与安全审计**：[github.com/UniClipboard/UniClipboard](https://github.com/UniClipboard/UniClipboard)
`,
  },
};
