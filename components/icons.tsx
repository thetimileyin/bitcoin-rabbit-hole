/**
 * MingCute icons (Core Regular, Apache-2.0), wrapped so they size with the
 * surrounding text and sit on its baseline. Icons are decorative by default:
 * put the accessible name on the link or button that contains them.
 */
import {
  AddRegular,
  ArrowDownRegular,
  ArrowLeftRegular,
  ArrowRightDownRegular,
  ArrowRightRegular,
  ArrowRightUpRegular,
  BookRegular,
  CheckRegular,
  CloseRegular,
  Edit2Regular,
  Link2Regular,
  MenuRegular,
  BulbRegular,
  GithubRegular,
  GitPullRequestRegular,
  Refresh2Regular,
  Search2Regular,
  ShuffleRegular,
  SubtractRegular,
} from "@mingcute/react/core-regular";
import type { ComponentType, SVGProps } from "react";

type IconProps = { className?: string };
type Mingcute = ComponentType<SVGProps<SVGSVGElement> & { size?: number | string }>;

const DISPLAY = /(^|\s)([^\s:]+:)*(hidden|block|inline|inline-block|flex|grid)(\s|$)/;

function wrap(Icon: Mingcute, name: string) {
  const C = ({ className = "" }: IconProps) => (
    <Icon
      size="1.05em"
      aria-hidden="true"
      focusable="false"
      // Default to inline-block, unless the caller sets its own display (e.g. "hidden sm:inline").
      className={`${DISPLAY.test(className) ? "" : "inline-block "}shrink-0 align-[-0.15em] ${className}`}
    />
  );
  C.displayName = name;
  return C;
}

export const IconArrowRight = wrap(ArrowRightRegular, "IconArrowRight");
export const IconArrowLeft = wrap(ArrowLeftRegular, "IconArrowLeft");
export const IconArrowDown = wrap(ArrowDownRegular, "IconArrowDown");
export const IconArrowUpRight = wrap(ArrowRightUpRegular, "IconArrowUpRight");
export const IconArrowDownRight = wrap(ArrowRightDownRegular, "IconArrowDownRight");
export const IconClose = wrap(CloseRegular, "IconClose");
export const IconCheck = wrap(CheckRegular, "IconCheck");
export const IconAdd = wrap(AddRegular, "IconAdd");
export const IconSubtract = wrap(SubtractRegular, "IconSubtract");
export const IconRefresh = wrap(Refresh2Regular, "IconRefresh");
export const IconShuffle = wrap(ShuffleRegular, "IconShuffle");
export const IconBook = wrap(BookRegular, "IconBook");
export const IconGithub = wrap(GithubRegular, "IconGithub");
export const IconPullRequest = wrap(GitPullRequestRegular, "IconPullRequest");
export const IconEdit = wrap(Edit2Regular, "IconEdit");
export const IconLink = wrap(Link2Regular, "IconLink");
export const IconBulb = wrap(BulbRegular, "IconBulb");
export const IconSearch = wrap(Search2Regular, "IconSearch");
export const IconMenu = wrap(MenuRegular, "IconMenu");
