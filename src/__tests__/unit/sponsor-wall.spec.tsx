import { render, screen, within } from "@testing-library/react";
import { createTranslator } from "next-intl";

import { SponsorHero } from "@/components/landing/SponsorHero";
import { SponsorWall } from "@/components/landing/SponsorWall";
import { getPublicSponsors } from "@/lib/sponsors-store";

import messages from "../../../messages/zh.json";

jest.mock("next-intl/server", () => ({
  getLocale: async () => "zh",
  getTranslations: async (
    namespace: "landing.sponsor.hero" | "landing.sponsor.wall",
  ) => createTranslator({ locale: "zh", messages, namespace }),
}));
jest.mock("../../lib/sponsors-store", () => ({ getPublicSponsors: jest.fn() }));

it("keeps every name visible once on the wall and connects orbit buttons to the same profiles", async () => {
  const people = Array.from({ length: 13 }, (_, i) => ({
    id: String(i),
    name: `Person ${i}`,
    note: `Note ${i}`,
    url: `https://example.org/${i}`,
  }));
  jest.mocked(getPublicSponsors).mockResolvedValue(people);
  render(
    <>
      {await SponsorHero()}
      {await SponsorWall()}
    </>,
  );
  const list = screen.getByRole("list");
  expect(within(list).getAllByRole("listitem")).toHaveLength(13);
  for (const [index, person] of people.entries()) {
    const triggers = screen.getAllByRole("button", { name: person.name });
    expect(triggers).toHaveLength(index < 12 ? 2 : 1);
    const target = within(list)
      .getByRole("button", { name: person.name })
      .getAttribute("popovertarget")!;
    const profile = document.getElementById(target)!;
    expect(profile).toHaveTextContent(person.note);
    expect(profile.querySelector("a")).toHaveAttribute("href", person.url);
    for (const trigger of triggers)
      expect(trigger).toHaveAttribute("popovertarget", target);
  }
});

it("offers a direct payment link when the wall is empty", async () => {
  jest.mocked(getPublicSponsors).mockResolvedValue([]);
  render(await SponsorWall());
  expect(screen.queryByRole("list")).toBeNull();
  expect(screen.getByRole("link")).toHaveAttribute("href", "#sponsor-pay");
});
