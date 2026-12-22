import { getLocale, getTranslations } from "next-intl/server";

import { AnimateIn } from "@/components/landing/AnimateIn";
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
  eyebrow: "直接扫码赞助 · 零平台抽成",
  titleLine1: "微信或支付宝，",
  titleLine2: "扫码即达",
  subtitle:
    "无需注册第三方账号，任意金额随心支持——每一分都会直接用于服务器续费与日常开发维护。",
  stepsTitle: "赞助后如何登上赞助墙",
  steps: [
    {
      index: "01",
      title: "扫码随心赞助",
      desc: "微信或支付宝扫一扫，金额不限；付款备注留个昵称会更方便核对。",
    },
    {
      index: "02",
      title: "发一封简短邮件",
      desc: "把你的昵称或付款截图发到下方邮箱，方便我确认你的赞助记录。",
    },
    {
      index: "03",
      title: "领取专属填写链接",
      desc: "核对后会回复赞助墙邀请链接，名字、头像与全部赞助权益立即生效。",
    },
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
      mobileGuide: "保存图片或长按二维码 → 打开微信「扫一扫」→ 右下角相册选取",
      zoomAriaLabel: "放大微信支付收款码",
      switchToLabel: "切换微信支付",
      qrAlt: "UniClipboard 微信支付收款二维码",
    },
    alipay: {
      name: "支付宝",
      scanPrompt: "打开支付宝「扫一扫」",
      recipientLabel: "收款方：神来之笔 (**航)",
      saveLabel: "保存支付宝收款码",
      mobileGuide: "保存图片或长按二维码 → 打开支付宝「扫一扫」→ 相册选取",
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
      className="scroll-mt-24 bg-[var(--bento-canvas)] py-8 md:py-12"
    >
      <div className="landing-shell">
        <AnimateIn variant="fade-up" duration={0.55}>
          <SponsorQrPayInteractive
            methods={SPONSOR_DIRECT_QR_METHODS}
            copy={ZH_DIRECT_PAY_COPY}
            contactEmail={SPONSOR_CONTACT_EMAIL}
            claimMailHref={claimMailHref}
            afdianChannel={afdianChannel}
          />
        </AnimateIn>
      </div>
    </section>
  );
}
