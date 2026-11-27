import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { SafeImage } from '../components/ui/SafeImage';
import { PRODUCT_MEDIA } from '../content/productMedia';
import { PARENTS_CAREGIVERS_CONTENT } from '../content/siteContent';

export function ParentsCaregiversPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold text-[#68458A]">
            Parents, Caregivers & Educators · Bangladesh
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-[#23192D]">
            {PARENTS_CAREGIVERS_CONTENT.heading}
          </h1>
          <p className="mt-3 text-base text-[#5C4D6E] leading-relaxed">
            {PARENTS_CAREGIVERS_CONTENT.intro}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/product/comfortcare-starter-kit">
              <Button variant="primary">See Starter Kit</Button>
            </Link>
            <Link to="/contact">
              <Button variant="outline">School & Organisation Enquiries</Button>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 overflow-hidden rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] aspect-[4/3]">
          <SafeImage
            src={PRODUCT_MEDIA.padsAndPouch.url}
            alt={PRODUCT_MEDIA.padsAndPouch.alt}
            fallbackTitle="Replacement Pads & Pouch"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        {PARENTS_CAREGIVERS_CONTENT.sections.map((section) => (
          <section
            key={section.title}
            className="rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-6"
          >
            <h2 className="text-lg font-semibold text-[#23192D]">
              {section.title}
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-[#5C4D6E]">
              {section.points.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <Check
                    className="h-4 w-4 text-[#68458A] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="mt-12 rounded-2xl border border-[#E8DFF0] bg-[#F3D4E0]/35 p-6 sm:p-8">
        <h2 className="text-xl font-bold text-[#23192D]">
          Special Education Institutions & Support Organisations
        </h2>
        <p className="mt-2 text-sm sm:text-base text-[#23192D]/90 max-w-3xl leading-relaxed">
          If you support students or families in Bangladesh and would like to explore Starter Kits or printed visual guides for your school or centre, please reach out through our contact form. No medical or diagnostic records are ever required.
        </p>
        <div className="mt-5">
          <Link to="/contact">
            <Button variant="primary">Message Our Team</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
