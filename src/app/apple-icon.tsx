import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const UNIC_LOGO_PATH =
  "M313 274H425V336H482V397H537V460H717V397H772V336H829V274H941V590H1006V663H941V725H1067V785H941V843H1006V909H941V874H878V952H376V874H313V909H247V843H313V785H186V725H313V663H247V590H313ZM392 460H457V523H392ZM797 460H862V523H797ZM454 634H521V742H454ZM733 634H801V742H733ZM565 779H689V829H653V875H601V829H565Z";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#000000",
      }}
    >
      <svg
        width="180"
        height="180"
        viewBox="0 0 1254 1254"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d={UNIC_LOGO_PATH} fill="#FFFFFF" fillRule="evenodd" />
      </svg>
    </div>,
    { ...size },
  );
}
