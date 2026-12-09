import { createClient } from '@/lib/supabase/server'
import { getSession, roleHome } from '@/lib/auth'
import { SiteHeader } from '@/components/site/site-header'
import { AboutSection, ContactFooter, DoctorsSection, Hero, ServicesSection } from '@/components/site/sections'
import type { DoctorWithUser } from '@/lib/types'

export default async function HomePage() {
  const [session, supabase] = await Promise.all([getSession(), createClient()])
  const { data } = await supabase
    .from('doctors')
    .select('*, users(full_name), doctor_availability(*)')
    .order('experience_years', { ascending: false })
  const doctors = (data ?? []) as DoctorWithUser[]

  return (
    <>
      <SiteHeader dashboardHref={session ? roleHome(session.profile.role) : null} />
      <main>
        <Hero doctorCount={doctors.length} />
        <DoctorsSection doctors={doctors} />
        <ServicesSection />
        <AboutSection />
      </main>
      <ContactFooter />
    </>
  )
}
