import Link from "next/link";
import { Notice } from "@/components/notice";

export default function NotFound() {
  return (
    <Notice title="We could not find that page">
      <p>The link may be old, or the job may be gone.</p>
      <Link className="text-link" href="/">Go to the home page</Link>
    </Notice>
  );
}
