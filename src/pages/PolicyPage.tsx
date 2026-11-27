import { Link, useParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { POLICY_CONTENT } from '../content/siteContent';

export function PolicyPage() {
  const { type } = useParams<{ type: string }>();
  const key =
    type === 'shipping' || type === 'returns' || type === 'privacy'
      ? type
      : 'shipping';
  const policy = POLICY_CONTENT[key];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-6 sm:p-10">
        <p className="text-xs font-semibold text-[#68458A]">
          ComfortCare Store Policy
        </p>
        <h1 className="mt-2 text-3xl font-bold text-[#23192D]">{policy.title}</h1>
        <p className="mt-2 text-base text-[#5C4D6E]">{policy.summary}</p>

        <div className="mt-8 space-y-6">
          {policy.sections.map((section) => (
            <section key={section.heading} className="border-t border-[#E8DFF0] pt-5">
              <h2 className="text-lg font-semibold text-[#23192D]">
                {section.heading}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#5C4D6E] leading-relaxed">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-[#E8DFF0] flex flex-wrap gap-3">
          <Link to="/contact">
            <Button variant="primary">Ask a Question</Button>
          </Link>
          <Link to="/shop">
            <Button variant="outline">Return to Shop</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
