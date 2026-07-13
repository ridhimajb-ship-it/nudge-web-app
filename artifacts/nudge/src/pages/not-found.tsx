import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="text-center space-y-6 max-w-md">
        <h1 className="text-6xl font-serif text-primary">404</h1>
        <h2 className="text-2xl font-medium text-foreground">Page not found</h2>
        <p className="text-muted-foreground">
          We couldn't find the page you were looking for. Maybe it wandered off to buy a coffee.
        </p>
        <Link href="/">
          <Button className="rounded-full mt-4">Return Home</Button>
        </Link>
      </div>
    </div>
  );
}
