import { getLocale, getTranslations } from "next-intl/server";

import {
  type SponsorQrPayCopy,
  SponsorQrPayInteractive,
} from "@/components/landing/SponsorQrPayInteractive";
import {
  hasDirectQrSponsor,
  SPONSOR_CONTACT_EMAIL,
  SPONSOR_DIRECT_QR_METHODS,
  sponsorChannels,
} from "@/lib/sponsors";

/**
 * Chinese-only direct sponsorship copy. Co-located here (instead of
 * `messages/*.json`) so non-zh locales don't serialize unused QR-payment copy
 * into every page's client bundle.
 */
const ZH_DIRECT_PAY_COPY: SponsorQrPayCopy = {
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
      mobileGuide: "保存或长按收款码，在微信「扫一扫」中从相册选取。",
      zoomAriaLabel: "放大微信支付收款码",
      switchToLabel: "切换微信支付",
      qrAlt: "UniClipboard 微信支付收款二维码",
    },
    alipay: {
      name: "支付宝",
      scanPrompt: "打开支付宝「扫一扫」",
      recipientLabel: "收款方：神来之笔 (**航)",
      saveLabel: "保存支付宝收款码",
      mobileGuide: "保存或长按收款码，在支付宝「扫一扫」中从相册选取。",
      zoomAriaLabel: "放大支付宝收款码",
      switchToLabel: "切换支付宝",
      qrAlt: "UniClipboard 支付宝收款二维码",
    },
  },
};

export async function SponsorQrPay() {
  const locale = await getLocale();
  if (!hasDirectQrSponsor(locale)) {
    return null;
  }

  const tCta = await getTranslations("landing.sponsor.cta");
  const afdianChannel = sponsorChannels(locale).find((c) => c.id === "afdian");
  const claimMailHref = `mailto:${SPONSOR_CONTACT_EMAIL}?subject=${encodeURIComponent(
    tCta("claimMailSubject"),
  )}&body=${encodeURIComponent(tCta("claimMailBody"))}`;

  return (
    <section
      id="sponsor-pay"
      aria-labelledby="pay-title"
      className="scroll-mt-20 py-6 md:py-10"
    >
      <div className="landing-shell">
        <SponsorQrPayInteractive
          methods={SPONSOR_DIRECT_QR_METHODS}
          copy={ZH_DIRECT_PAY_COPY}
          contactEmail={SPONSOR_CONTACT_EMAIL}
          claimMailHref={claimMailHref}
          afdianChannel={afdianChannel}
        />
      </div>
    </section>
  );
}
