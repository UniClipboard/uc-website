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
  eyebrow: "扫码赞助 · 零平台抽成",
  title: "请我喝杯咖啡",
  subtitle: "金额随心，欢迎备注昵称方便核对。",
  stepsTitle: "已赞助？领取赞助权益",
  steps: [
    "发邮件告诉我赞助方式和付款备注，也可以附上隐去敏感信息的付款截图。",
    "核对后，我会回复专属链接。请打开链接填写想展示的昵称、头像和留言。",
    "资料经人工确认后会出现在赞助墙上。如需协助领取 Unic Cloud 席位，请在邮件中告诉我。",
  ],
  copyEmail: "复制邮箱",
  copiedEmail: "已复制",
  sendEmail: "发邮件",
  amountHint: "任意金额",
  placeholderBadge: "示例二维码 · 替换为真实收款码即生效",
  saveQrShort: "保存收款码",
  zoomLabel: "放大扫描",
  copyError: "请手动复制邮箱地址",
  mobileTabsAriaLabel: "选择扫码支付方式",
  closeDialogLabel: "关闭放大二维码弹窗",
  afdianPrompt: "想按月支持？",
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

    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
    };
    fireEvent.click(screen.getByRole("button", { name: "放大微信支付收款码" }));

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("微信支付")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: "切换支付宝" }));
    expect(within(dialog).getByText("支付宝")).toBeInTheDocument();

    fireEvent(dialog, new Event("cancel"));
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

    fireEvent.click(screen.getByText(copy.stepsTitle));
    expect(screen.getByText(copy.steps[2])).toBeVisible();
    expect(screen.getByRole("link", { name: "发邮件" })).toHaveAttribute(
      "href",
      mailHref,
    );
    fireEvent.click(screen.getByRole("button", { name: "复制邮箱" }));
    expect(writeText).toHaveBeenCalledWith(SPONSOR_CONTACT_EMAIL);
    expect(
      await screen.findByRole("button", { name: "已复制" }),
    ).toBeInTheDocument();
  });
});
