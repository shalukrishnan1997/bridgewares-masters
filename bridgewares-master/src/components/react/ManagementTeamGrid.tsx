'use client';

import { BorderBeam } from '@/components/ui/border-beam';
import { MagicCard } from '@/components/ui/magic-card';
import { ShineBorder } from '@/components/ui/shine-border';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import {
  mailtoForDirector,
  telHref,
  whatsappHref,
} from '@/lib/management-contact';
import { cn } from '@/lib/utils';
import { ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';

export type ManagementTeamMemberVM = {
  name: string;
  role: string;
  bio: string;
  imageSrc: string;
  imageSrcSet?: string;
  contact: {
    desk: string;
    email: string;
    phone: string;
    linkedinUrl?: string;
  };
};

export default function ManagementTeamGrid({
  members,
  className,
}: {
  members: ManagementTeamMemberVM[];
  className?: string;
}) {
  const reduce = usePrefersReducedMotion();

  return (
    <ul
      className={cn(
        'mt-12 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4',
        className
      )}
    >
      {members.map((member, index) => (
        <li key={member.name}>
          <div className="relative h-full rounded-2xl">
            {!reduce && (
              <ShineBorder
                borderWidth={1.5}
                duration={11 + index * 1.2}
                shineColor={[
                  'transparent',
                  '#99f6e4',
                  '#0d9488',
                  '#134e4a',
                  'transparent',
                ]}
                className="rounded-2xl opacity-90"
              />
            )}
            <MagicCard
              className="relative z-10 flex h-full min-h-0 flex-col rounded-2xl shadow-md shadow-stone-900/[0.05] ring-1 ring-stone-200/80 transition-shadow duration-300 hover:shadow-lg hover:shadow-teal-900/[0.08]"
              gradientSize={260}
              gradientFrom="#99f6e4"
              gradientTo="#115e59"
              gradientColor="#14b8a6"
              gradientOpacity={0.16}
            >
              {!reduce && (
                <BorderBeam
                  size={88}
                  duration={11}
                  borderWidth={1.5}
                  colorFrom="#2dd4bf"
                  colorTo="#0f766e"
                  initialOffset={index * 12}
                  className="rounded-[inherit]"
                />
              )}
              <div className="flex h-full flex-col overflow-hidden rounded-[inherit] bg-white">
                <div className="relative aspect-[3/4] w-full shrink-0 overflow-hidden bg-gradient-to-b from-stone-100 to-stone-200 sm:aspect-[4/5]">
                  <img
                    src={member.imageSrc}
                    srcSet={member.imageSrcSet}
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 22vw"
                    alt={`Portrait of ${member.name}, ${member.role}`}
                    width={960}
                    height={1200}
                    className="h-full w-full object-cover object-top transition duration-500 ease-out group-hover:scale-[1.03]"
                    loading="lazy"
                    decoding="async"
                  />
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white via-white/70 to-transparent"
                    aria-hidden
                  />
                </div>
                <div className="relative flex flex-1 flex-col border-t border-stone-100 bg-white px-4 pb-5 pt-4 sm:px-5">
                  <h3 className="font-display text-lg font-normal tracking-tight text-stone-900 sm:text-xl">
                    {member.name}
                  </h3>
                  <p className="mt-1 text-[0.65rem] font-semibold uppercase tracking-wider text-teal-800">
                    {member.role}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-stone-600 sm:text-sm">
                    {member.bio}
                  </p>
                  <div className="mt-4 space-y-2 border-t border-stone-100 pt-4 text-xs text-stone-600">
                    <p className="flex gap-2">
                      <MapPin
                        className="mt-0.5 size-3.5 shrink-0 text-teal-800"
                        aria-hidden
                      />
                      <span>
                        <span className="sr-only">Desk: </span>
                        {member.contact.desk}
                      </span>
                    </p>
                    <p className="flex gap-2">
                      <Mail
                        className="mt-0.5 size-3.5 shrink-0 text-teal-800"
                        aria-hidden
                      />
                      <a
                        href={mailtoForDirector(
                          member.name,
                          member.contact.email
                        )}
                        className="break-all font-medium text-teal-900 underline decoration-teal-800/30 underline-offset-2 transition hover:decoration-teal-800"
                      >
                        {member.contact.email}
                      </a>
                    </p>
                    <p className="flex gap-2">
                      <Phone
                        className="mt-0.5 size-3.5 shrink-0 text-teal-800"
                        aria-hidden
                      />
                      <a
                        href={telHref(member.contact.phone)}
                        className="font-medium text-teal-900 underline decoration-teal-800/30 underline-offset-2 transition hover:decoration-teal-800"
                      >
                        {member.contact.phone}
                      </a>
                    </p>
                    <p className="flex gap-2">
                      <MessageCircle
                        className="mt-0.5 size-3.5 shrink-0 text-teal-800"
                        aria-hidden
                      />
                      <a
                        href={whatsappHref(member.contact.phone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-teal-900 underline decoration-teal-800/30 underline-offset-2 transition hover:decoration-teal-800"
                      >
                        WhatsApp
                      </a>
                    </p>
                    {member.contact.linkedinUrl ? (
                      <p className="flex gap-2">
                        <ExternalLink
                          className="mt-0.5 size-3.5 shrink-0 text-teal-800"
                          aria-hidden
                        />
                        <a
                          href={member.contact.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-teal-900 underline decoration-teal-800/30 underline-offset-2 transition hover:decoration-teal-800"
                        >
                          LinkedIn
                        </a>
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            </MagicCard>
          </div>
        </li>
      ))}
    </ul>
  );
}
