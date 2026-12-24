import { fireEvent, render, screen, within } from "@testing-library/react";

import {
  type SponsorQrPayCopy,
  SponsorQrPayInteractive,
} from "@/components/landing/SponsorQrPayInteractive";
import {
  hasDirectQrSponsor,
  SPONSOR_CONTACT_EMAIL,
  SPONSOR_DIRECT_QR_METHODS,
  SPONSOR_PAY_ANCHOR,
  sponsorChannels,
  sponsorPrimaryCtaTarget,
} from "@/lib/sponsors";

jest.mock("../../components/liquid-glass/glass-tabs", () => ({
  GlassTabs: ({
    options,
    value,
    onValueChange,
    "aria-label": ariaLabel,
  }: {
    options: readonly { value: string; label: string }[];
    value: string;
    onValueChange: (next: string) => void;
    "aria-label": string;
  }) => (
    <div role="radiogroup" aria-label={ariaLabel}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="radio"
          aria-checked={opt.value === value}
          onClick={() => onValueChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  ),
}));

const copy: SponsorQrPayCopy = {
  eyebrow: "直接扫码赞助 · 零平台抽成",
  titleLine1: "微信或支付宝，",
  titleLine2: "扫码即达",
  subtitle: "无需注册第三方账号，任意金额随心支持。",
  stepsTitle: "赞助后如何登上赞助墙",
  steps: [
    { index: "01", title: "扫码随心赞助", desc: "微信或支付宝扫一扫。" },
    { index: "02", title: "发一封简短邮件", desc: "把昵称发到下方邮箱。" },
    { index: "03", title: "领取专属填写链接", desc: "核对后回复填写链接。" },
  ],
  copyEmail: "复制邮箱",
  copiedEmail: "已复制",
  sendEmail: "发邮件",
  amountHint: "任意金额",
  placeholderBadge: "示例二维码 · 替换为真实收款码即生效",
  saveQrShort: "保存收款码",
  zoomLabel: "放大扫描",
  clickToZoomHint: "点击放大扫描",
  mobileTabsAriaLabel: "选择扫码支付方式",
  closeDialogLabel: "关闭放大二维码弹窗",
  afdianPrompt: "习惯按月发电或需要平台订单记录？",
  afdianCta: "前往爱发电",
  methods: {
    wechat: {
      name: "微信支付",
      scanPrompt: "打开微信「扫一扫」",
      recipientLabel: "收款方：noo(**航)",
      saveLabel: "保存微信收款码",
      mobileGuide: "保存图片 → 打开微信「扫一扫」→ 相册选取",
      zoomAriaLabel: "放大微信支付收款码",
      switchToLabel: "切换微信支付",
      qrAlt: "UniClipboard 微信支付收款二维码",
    },
    alipay: {
      name: "支付宝",
      scanPrompt: "打开支付宝「扫一扫」",
      recipientLabel: "收款方：神来之笔 (**航)",
      saveLabel: "保存支付宝收款码",
      mobileGuide: "保存图片 → 打开支付宝「扫一扫」→ 相册选取",
      zoomAriaLabel: "放大支付宝收款码",
      switchToLabel: "切换支付宝",
      qrAlt: "UniClipboard 支付宝收款二维码",
    },
  },
};

describe("sponsor direct QR config", () => {
  it("enables direct QR anchor only for Simplified Chinese (zh)", () => {
    expect(hasDirectQrSponsor("zh")).toBe(true);
    expect(hasDirectQrSponsor("en")).toBe(false);
    expect(hasDirectQrSponsor("zh-TW")).toBe(false);

    expect(sponsorPrimaryCtaTarget("zh")).toEqual({
      href: SPONSOR_PAY_ANCHOR,
      external: false,
    });
    expect(sponsorPrimaryCtaTarget("en")).toEqual({
      href: "https://ko-fi.com/mkdir700",
      external: true,
    });
  });
});

describe("SponsorQrPayInteractive", () => {
  const afdianChannel = sponsorChannels("zh")[0];
  const mailHref = `mailto:${SPONSOR_CONTACT_EMAIL}?subject=test`;

  it("renders both WeChat Pay and Alipay QR cards alongside the secondary Afdian link", () => {
    render(
      <SponsorQrPayInteractive
        methods={SPONSOR_DIRECT_QR_METHODS}
        copy={copy}
        contactEmail={SPONSOR_CONTACT_EMAIL}
        claimMailHref={mailHref}
        afdianChannel={afdianChannel}
      />,
    );

    expect(
      screen.getAllByAltText("UniClipboard 微信支付收款二维码").length,
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByAltText("UniClipboard 支付宝收款二维码").length,
    ).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText(copy.placeholderBadge)).not.toBeInTheDocument();

    const afdianLink = screen.getByRole("link", { name: "前往爱发电" });
    expect(afdianLink).toHaveAttribute("href", "https://afdian.com/a/mkdir700");

    const downloadLinks = screen
      .getAllByRole("link", { name: /保存/ })
      .map((el) => el.getAttribute("download"));
    expect(downloadLinks).toContain("uniclipboard-wechat-pay.png");
    expect(downloadLinks).toContain("uniclipboard-alipay.png");
  });

  it("switches mobile payment tabs between WeChat Pay and Alipay", () => {
    render(
      <SponsorQrPayInteractive
        methods={SPONSOR_DIRECT_QR_METHODS}
        copy={copy}
        contactEmail={SPONSOR_CONTACT_EMAIL}
        claimMailHref={mailHref}
        afdianChannel={afdianChannel}
      />,
    );

    expect(
      screen.getByRole("link", { name: "保存微信收款码" }),
    ).toBeInTheDocument();

    const tabs = screen.getByRole("radiogroup", { name: "选择扫码支付方式" });
    fireEvent.click(within(tabs).getByRole("radio", { name: "支付宝" }));

    expect(
      screen.getByRole("link", { name: "保存支付宝收款码" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("保存图片 → 打开支付宝「扫一扫」→ 相册选取"),
    ).toBeInTheDocument();
  });

  it("opens, switches, and closes the enlarged QR scan dialog", () => {
    render(
      <SponsorQrPayInteractive
        methods={SPONSOR_DIRECT_QR_METHODS}
        copy={copy}
        contactEmail={SPONSOR_CONTACT_EMAIL}
        claimMailHref={mailHref}
        afdianChannel={afdianChannel}
      />,
    );

    fireEvent.click(
      screen.getAllByRole("button", { name: "放大微信支付收款码" })[0],
    );

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("微信支付")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: "切换支付宝" }));
    expect(within(dialog).getByText("支付宝")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("copies the sponsor contact email to clipboard", async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: { writeText },
    });

    render(
      <SponsorQrPayInteractive
        methods={SPONSOR_DIRECT_QR_METHODS}
        copy={copy}
        contactEmail={SPONSOR_CONTACT_EMAIL}
        claimMailHref={mailHref}
        afdianChannel={afdianChannel}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "复制邮箱" }));
    expect(writeText).toHaveBeenCalledWith(SPONSOR_CONTACT_EMAIL);
    expect(
      await screen.findByRole("button", { name: "已复制" }),
    ).toBeInTheDocument();
  });
});
