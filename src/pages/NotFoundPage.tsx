import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 text-center">
      <div className="rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-8 sm:p-10">
        <p className="text-sm font-bold tabular-nums text-[#68458A]">404</p>
        <h1 className="mt-2 text-3xl font-bold text-[#23192D]">
          Page Not Found
        </h1>
        <p className="mt-3 text-base text-[#5C4D6E]">
          The page you looked for is not here. You can return home or browse our wearable period care collection.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/">
            <Button variant="primary">Back to Home</Button>
          </Link>
          <Link to="/shop">
            <Button variant="outline">Open Shop</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
