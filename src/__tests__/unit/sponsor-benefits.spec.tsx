import { readFileSync } from "node:fs";
import { join } from "node:path";

import { render, screen, within } from "@testing-library/react";
import { createTranslator } from "next-intl";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { SponsorBenefits } from "@/components/landing/SponsorBenefits";
import { routing } from "@/i18n/routing";
import { SPONSOR_CLOUD_TRAFFIC } from "@/lib/sponsors";

jest.mock("next-intl/server", () => ({ getTranslations: jest.fn() }));
jest.mock("../../components/liquid-glass", () => ({
  GlassButton: ({ children }: { children: ReactNode }) => children,
}));

it.each(routing.locales)(
  "shows the same Unic Cloud allowance on the sponsor page and certificate in %s",
  async (locale) => {
    const messages = JSON.parse(
      readFileSync(join(process.cwd(), "messages", `${locale}.json`), "utf8"),
    );
    const config = {
      locale,
      messages,
      onError(error: Error) {
        throw error;
      },
    };
    const benefits = createTranslator({
      ...config,
      namespace: "landing.sponsor.benefits",
    });
    jest.mocked(getTranslations).mockResolvedValue(benefits);

    render(await SponsorBenefits());
    const cloud = within(screen.getByRole("article", { name: /Unic Cloud/ }));
    expect(cloud.getByRole("link", { name: /Unic Cloud/ })).toHaveAttribute(
      "href",
      "https://cloud.uniclipboard.app/#how-it-works",
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(4);

    const claim = createTranslator({ ...config, namespace: "sponsorClaim" });
    expect(claim("cloudSeatTitle")).toContain("Unic Cloud");
    const certificate = claim("cloudSeatBody", SPONSOR_CLOUD_TRAFFIC);
    const expected = { monthly: "200 MB", permanent: "2 GB" };
    for (const [key, amount] of Object.entries(expected)) {
      const label = cloud.getByText(benefits(`cloud.${key}`));
      expect(label.nextElementSibling).toHaveTextContent(amount);
      expect(certificate).toContain(amount);
    }
  },
);
