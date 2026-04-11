import Link from "next/link";
import { BookOpen } from "lucide-react";
import Button from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center text-center p-6">
      <BookOpen size={56} className="text-brand-300 mb-6" />
      <h1 className="text-5xl font-extrabold text-gray-900 mb-2">404</h1>
      <p className="text-lg text-gray-500 mb-8">This page could not be found.</p>
      <Link href="/">
        <Button>Back to Home</Button>
      </Link>
    </div>
  );
}
