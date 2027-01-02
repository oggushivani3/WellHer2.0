"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileText,
  Info,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserCheck,
} from "lucide-react";
import { SEASONAL_GUIDANCE_TOPICS } from "@/lib/femtech/seasonal-guidance-topics";
import type { SeasonalGuidanceTopicId } from "@/lib/femtech/seasonal-guidance-topics";
import {
  DOCTOR_SPECIALTIES,
  VERIFIED_DOCTORS,
  type DoctorSpecialty,
} from "./doctorsData";

const SAMPLE_PREVIEW_SLOTS: readonly {
  specialty: Exclude<DoctorSpecialty, "All">;
  focus: string;
  mode: string;
}[] = [
  {
    specialty: "Gynecologist / OB-GYN",
    focus: "Menstrual health, cycle patterns, pelvic pain, preventive care",
    mode: "In-person & Teleconsult",
  },
  {
    specialty: "Endocrinologist",
    focus: "Hormone evaluations, thyroid & metabolic reviews",
    mode: "In-person & Teleconsult",
  },
  {
    specialty: "General Physician",
    focus: "Primary care, baseline blood work & initial referrals",
    mode: "In-person & Teleconsult",
  },
  {
    specialty: "Nutrition & Hormone Care",
    focus: "Iron, vitamin & balanced nutrition guidance for cycle health",
    mode: "Teleconsult",
  },
];

const VERIFICATION_STEPS = [
  {
    step: "01",
    title: "Credential Verification",
    description:
      "Professional qualifications and registration are checked.",
    icon: FileCheck2,
  },
  {
    step: "02",
    title: "Doctor Consent",
    description: "Doctors explicitly agree to be listed.",
    icon: UserCheck,
  },
  {
    step: "03",
    title: "Listing Approval",
    description:
      "Only approved and verified profiles become publicly visible.",
    icon: CheckCircle2,
  },
] as const;

export function DoctorDirectoryWorkspace() {
  const [selectedSpecialty, setSelectedSpecialty] =
    useState<DoctorSpecialty>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [seasonalTopic, setSeasonalTopic] =
    useState<SeasonalGuidanceTopicId>("cold-flu");
  const [seasonalGuidance, setSeasonalGuidance] = useState<string | null>(null);
  const [guidanceError, setGuidanceError] = useState<string | null>(null);
  const [guidanceLoading, setGuidanceLoading] = useState(false);
  const [coordinates, setCoordinates] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [manualLocation, setManualLocation] = useState("");
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);

  const hasVerifiedListings = VERIFIED_DOCTORS.some(
    (doc) => doc.verified && doc.consentRecorded
  );

  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return VERIFIED_DOCTORS.filter((doc) => {
      if (!doc.verified || !doc.consentRecorded) return false;
      if (selectedSpecialty !== "All" && doc.specialty !== selectedSpecialty) {
        return false;
      }
      if (!q) return true;
      return `${doc.name} ${doc.specialty} ${doc.clinic} ${doc.city} ${doc.languages.join(" ")}`
        .toLowerCase()
        .includes(q);
    });
  }, [searchQuery, selectedSpecialty]);

  const filteredSampleSlots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SAMPLE_PREVIEW_SLOTS.filter((slot) => {
      if (selectedSpecialty !== "All" && slot.specialty !== selectedSpecialty) {
        return false;
      }
      if (!q) return true;
      return `${slot.specialty} ${slot.focus} ${slot.mode}`
        .toLowerCase()
        .includes(q);
    });
  }, [searchQuery, selectedSpecialty]);

  const handleGetSeasonalGuidance = async () => {
    setGuidanceLoading(true);
    setGuidanceError(null);
    setSeasonalGuidance(null);
    try {
      const response = await fetch("/api/femtech/seasonal-guidance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: seasonalTopic }),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setGuidanceError(json.message ?? "Unable to get seasonal guidance.");
        return;
      }
      setSeasonalGuidance(json.data.guidance);
    } catch {
      setGuidanceError("Network error while requesting seasonal guidance.");
    } finally {
      setGuidanceLoading(false);
    }
  };

  const handleUseCurrentLocation = () => {
    setLocationError(null);
    if (!navigator.geolocation) {
      setLocationError("Location access is not available in this browser.");
      return;
    }

    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords: current }) => {
        setCoordinates({
          latitude: current.latitude,
          longitude: current.longitude,
        });
        setManualLocation("");
        setLocationLoading(false);
      },
      () => {
        setCoordinates(null);
        setLocationError(
          "Could not access your location. Allow location permission or enter a city/postcode."
        );
        setLocationLoading(false);
      },
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: 12_000 }
    );
  };

  const doctorSearchTerm =
    selectedSpecialty === "All" ? "women's health doctor" : selectedSpecialty;
  const locationTerm = coordinates
    ? `${coordinates.latitude.toFixed(4)},${coordinates.longitude.toFixed(4)}`
    : manualLocation.trim();
  const mapsSearchUrl = locationTerm
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${doctorSearchTerm} near ${locationTerm}`
      )}`
    : null;

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">
      {/* Top Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <Link
          href="/femtech"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-4 py-1.5 text-xs font-semibold text-[#3D1833] shadow-xs transition-colors hover:bg-[#F7E0E4]"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#8F3F5E]" aria-hidden="true" />
          Back to CyclHer
        </Link>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8D5DA] bg-[#FFFDFC] px-3.5 py-1.5 text-xs font-semibold text-[#4A1D3D]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#8F3F5E]" aria-hidden="true" />
          {hasVerifiedListings
            ? `${filteredDoctors.length} verified clinicians`
            : "Demo Preview · Awaiting Verified Listings"}
        </span>
      </div>

      {/* Hero Header */}
      <header className="rounded-[2rem] border border-[#E8D5DA] bg-gradient-to-br from-[#F9ECEA] via-[#F6E6E7] to-[#F2DCE1] p-6 shadow-[0_16px_40px_-24px_rgba(61,24,51,0.18)] sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8F3F5E]">
              <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
              HealthBridge · Find a Doctor
            </p>
            <h1 className="font-display text-3xl font-semibold leading-tight text-[#3D1833] sm:text-4xl">
              Connect with verified care
            </h1>
            <p className="text-sm leading-relaxed text-[#5E4752] sm:text-[15px]">
              Browse women&apos;s health specialists who have completed
              verification and consented to be listed inside WellHer CyclHer.
            </p>
          </div>

          {/* Search input */}
          <div className="relative w-full lg:w-72">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8F3F5E]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search specialty or care area..."
              aria-label="Search doctors by specialty"
              className="w-full rounded-full border border-[#E5D3D6] bg-[#FFFDFC] py-2.5 pl-10 pr-4 text-xs text-[#3D1833] placeholder:text-[#8E7780] focus:border-[#8F3F5E] focus:outline-none focus:ring-2 focus:ring-[#F2CFD9] sm:text-sm"
            />
          </div>
        </div>

        {/* Category Filters */}
        <div
          role="group"
          aria-label="Filter by specialty"
          className="mt-5 flex flex-wrap items-center gap-2"
        >
          {DOCTOR_SPECIALTIES.map((specialty) => {
            const active = selectedSpecialty === specialty;
            return (
              <button
                key={specialty}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedSpecialty(specialty)}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-[#4A1D3D] bg-[#4A1D3D] text-white shadow-xs"
                    : "border-[#E8D5DA] bg-[#FFFDFC]/90 text-[#5C4450] hover:bg-[#F7E0E4] hover:text-[#3D1833]"
                }`}
              >
                {specialty}
              </button>
            );
          })}
        </div>
      </header>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-4 rounded-[1.75rem] border border-[#E8D5DA] bg-[#FFFDFC] p-5 shadow-[0_12px_28px_-20px_rgba(61,24,51,0.14)] sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#EED2D7] bg-[#F7E0E4] text-[#8F3F5E]">
              <Sparkles className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold text-[#3D1833]">
                Seasonal wellness guidance
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#5E4752]">
                Get general prevention and self-care information for common
                seasonal concerns. Your selected topic is sent to the AI
                provider only when you request guidance; no location or report
                is included. AI guidance is not diagnosis or treatment.
              </p>
            </div>
          </div>

          <label className="block space-y-1.5 text-xs font-semibold text-[#4A1D3D]">
            Choose a topic
            <select
              value={seasonalTopic}
              onChange={(event) =>
                setSeasonalTopic(event.target.value as SeasonalGuidanceTopicId)
              }
              className="w-full rounded-2xl border border-[#E5D3D6] bg-white px-3 py-2.5 text-sm font-normal text-[#3D1833] focus:border-[#8F3F5E] focus:outline-none"
            >
              {SEASONAL_GUIDANCE_TOPICS.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => void handleGetSeasonalGuidance()}
            disabled={guidanceLoading}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#4A1D3D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#36132C] disabled:cursor-wait disabled:opacity-60"
          >
            {guidanceLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {guidanceLoading ? "Getting guidance..." : "Get AI guidance"}
          </button>

          {guidanceError && (
            <p role="alert" className="rounded-xl bg-[#FDF0F4] px-3 py-2 text-xs text-[#942E50]">
              {guidanceError}{" "}
              {guidanceError.includes("consent") && (
                <Link href="/complete-profile" className="font-semibold underline">
                  Manage consent
                </Link>
              )}
            </p>
          )}

          {seasonalGuidance && (
            <div
              role="status"
              className="whitespace-pre-line rounded-2xl border border-[#E8D5DA] bg-[#FAF4F2] p-4 text-sm leading-relaxed text-[#3D1833]"
            >
              {seasonalGuidance}
              <p className="mt-3 border-t border-[#E8D5DA] pt-2 text-[11px] text-[#6E5960]">
                General educational information only. Contact a qualified
                clinician for personal medical advice.
              </p>
            </div>
          )}
        </div>

        <div className="space-y-4 rounded-[1.75rem] border border-[#E8D5DA] bg-[#FFFDFC] p-5 shadow-[0_12px_28px_-20px_rgba(61,24,51,0.14)] sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#EED2D7] bg-[#F7E0E4] text-[#8F3F5E]">
              <MapPin className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold text-[#3D1833]">
                Find nearby doctors
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#5E4752]">
                Search Google Maps for {doctorSearchTerm.toLowerCase()} near
                your current location or a place you enter.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={locationLoading}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#E5D3D6] bg-white px-4 py-2 text-xs font-semibold text-[#4A1D3D] transition-colors hover:bg-[#F7E0E4] disabled:cursor-wait disabled:opacity-60"
          >
            {locationLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {locationLoading ? "Getting location..." : "Use my location"}
          </button>

          <label className="block space-y-1.5 text-xs font-semibold text-[#4A1D3D]">
            Or enter a city / postcode
            <input
              type="text"
              value={manualLocation}
              onChange={(event) => {
                setManualLocation(event.target.value);
                setCoordinates(null);
                setLocationError(null);
              }}
              maxLength={120}
              placeholder="e.g. Bengaluru"
              className="w-full rounded-2xl border border-[#E5D3D6] bg-white px-3 py-2.5 text-sm font-normal text-[#3D1833] placeholder:text-[#8E7780] focus:border-[#8F3F5E] focus:outline-none"
            />
          </label>

          {locationError && (
            <p role="status" className="text-xs text-[#942E50]">
              {locationError}
            </p>
          )}

          {mapsSearchUrl && (
            <a
              href={mapsSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#4A1D3D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#36132C]"
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              Search nearby on Google Maps
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}

          <p className="text-[11px] leading-relaxed text-[#6E5960]">
            Your location is not saved by WellHer. Coordinates are included in
            the search link only if you choose to open Google Maps. Verify
            provider details before booking.
          </p>
        </div>
      </section>

      {/* Prominent Upload My Medical Report Action Card */}
      <section
        aria-label="Upload your medical report"
        className="flex flex-col gap-4 rounded-[1.75rem] border border-[#E8D5DA] bg-[#FFFDFC] p-5 shadow-[0_12px_28px_-20px_rgba(61,24,51,0.14)] sm:flex-row sm:items-center sm:justify-between sm:p-6"
      >
        <div className="flex items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#EED2D7] bg-[#F7E0E4] text-[#8F3F5E]">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-[#3D1833]">
              Prepare before your consultation
            </h2>
            <p className="max-w-xl text-xs leading-relaxed text-[#5E4752] sm:text-sm">
              Understand your medical reports and prepare for a discussion with
              a healthcare professional.
            </p>
          </div>
        </div>
        <Link
          href="/femtech/reports"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#4A1D3D] px-6 py-2.5 text-xs font-semibold text-white shadow-[0_10px_20px_-12px_rgba(61,24,51,0.45)] transition-all hover:-translate-y-0.5 hover:bg-[#36132C] sm:text-sm"
        >
          Upload My Medical Report
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>

      {/* Real Verified Listings OR Honest Demo Preview State */}
      {hasVerifiedListings ? (
        filteredDoctors.length > 0 ? (
          <section
            aria-label="Verified doctor listings"
            className="grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            {filteredDoctors.map((doc) => (
              <article
                key={doc.id}
                className="flex flex-col justify-between gap-4 rounded-[1.75rem] border border-[#EDE0DE] bg-[#FFFDFC] p-5 shadow-[0_12px_28px_-20px_rgba(61,24,51,0.16)] sm:p-6"
              >
                <div className="space-y-3">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#D8E1D3] bg-[#EFF4EC] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#3F6A3E]">
                      <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                      Verified &amp; Consented
                    </span>
                    <h2 className="font-display mt-2 text-xl font-semibold text-[#3D1833]">
                      {doc.name}
                    </h2>
                    <p className="text-xs font-semibold text-[#8F3F5E]">
                      {doc.specialty} · {doc.credentials}
                    </p>
                  </div>

                  <div className="space-y-1.5 text-xs text-[#5E4752]">
                    <p className="flex items-center gap-2">
                      <Building2 className="h-3.5 w-3.5 shrink-0 text-[#8F3F5E]" aria-hidden="true" />
                      <span>{doc.clinic}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#8F3F5E]" aria-hidden="true" />
                      <span>
                        {doc.city} · {doc.consultationMode}
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-[#8F3F5E]" aria-hidden="true" />
                      <span>{doc.timings}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {doc.languages.map((lang) => (
                      <span
                        key={lang}
                        className="rounded-full border border-[#EDE0DE] bg-[#FAF4F2] px-2.5 py-0.5 text-[11px] font-medium text-[#5C4450]"
                      >
                        {lang}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F2E5E8] pt-4">
                  <span className="text-xs font-semibold tabular-nums text-[#3D1833]">
                    {doc.phone}
                  </span>
                  <a
                    href={`tel:${doc.phone.replace(/[^\d+]/g, "")}`}
                    className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#4A1D3D] px-5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#36132C]"
                  >
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    Call Clinic
                  </a>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <div className="rounded-[1.75rem] border border-[#EDE0DE] bg-[#FFFDFC] p-8 text-center">
            <p className="font-display text-lg font-semibold text-[#3D1833]">
              No matching verified clinicians found
            </p>
            <p className="mt-1 text-xs text-[#6E5960]">
              Try selecting &ldquo;All&rdquo; specialties or clearing your search.
            </p>
          </div>
        )
      ) : (
        <section
          aria-label="Demo preview doctor directory"
          className="space-y-4"
        >
          {/* Compact Honest Demo Preview Banner */}
          <div className="flex flex-col gap-2 rounded-2xl border border-[#EAD3BD] bg-[#FBF3EA] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <span className="inline-flex items-center rounded-full border border-[#E6C5CE] bg-[#F7E0E4] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#4A1D3D]">
                Demo Preview · Not Real Doctors
              </span>
              <p className="text-xs leading-relaxed text-[#5E4752] sm:text-sm">
                No verified clinician profiles are published yet. These sample
                cards show the upcoming directory layout without inventing real
                names, clinics, credentials, or phone numbers.
              </p>
            </div>
          </div>

          {filteredSampleSlots.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredSampleSlots.map((slot) => (
                <article
                  key={slot.specialty}
                  className="flex flex-col justify-between gap-4 rounded-[1.75rem] border border-dashed border-[#D7B9BE] bg-gradient-to-br from-[#FFFDFC] to-[#FAF4F2] p-5 transition-colors hover:border-[#C59AA6] sm:p-6"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#EED2D7] bg-[#F7E0E4] text-[#8F3F5E]">
                          <Stethoscope className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                          <span className="inline-block rounded-full border border-[#EAD3BD] bg-[#FBF3EA] px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#9A6332]">
                            Demo Preview
                          </span>
                          <h3 className="font-display mt-1 text-lg font-semibold text-[#3D1833]">
                            {slot.specialty}
                          </h3>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-[#5E4752]">
                      {slot.focus}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[#7A636C]">
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5 text-[#8F3F5E]" aria-hidden="true" />
                        Verified clinic pending
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#8F3F5E]" aria-hidden="true" />
                        {slot.mode}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-[#F2E5E8] pt-3.5">
                    <span className="text-[11px] font-medium text-[#8B767E]">
                      Contact unavailable in preview
                    </span>
                    <button
                      type="button"
                      disabled
                      aria-disabled="true"
                      className="inline-flex min-h-9 cursor-not-allowed items-center gap-1.5 rounded-full bg-[#4A1D3D]/30 px-4 py-1.5 text-xs font-semibold text-white"
                    >
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      Call Disabled
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-[1.75rem] border border-[#EDE0DE] bg-[#FFFDFC] p-6 text-center">
              <p className="text-sm font-semibold text-[#3D1833]">
                No preview cards match your search
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedSpecialty("All");
                }}
                className="mt-3 inline-flex cursor-pointer items-center rounded-full border border-[#EDE0DE] bg-[#FAF4F2] px-4 py-1.5 text-xs font-semibold text-[#4A1D3D] hover:bg-[#F7E0E4]"
              >
                Reset filters
              </button>
            </div>
          )}
        </section>
      )}

      {/* How Doctor Verification Works (3-step standard, does NOT claim profiles are already verified) */}
      <section
        aria-labelledby="verification-process-heading"
        className="space-y-4 rounded-[2rem] border border-[#EDE0DE] bg-[#FFFDFC] p-6 shadow-[0_12px_28px_-20px_rgba(61,24,51,0.14)] sm:p-7"
      >
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8F3F5E]">
            Trust Standard
          </p>
          <h2
            id="verification-process-heading"
            className="font-display text-2xl font-semibold text-[#3D1833]"
          >
            How Doctor Verification Works
          </h2>
          <p className="text-xs text-[#6E5960] sm:text-sm">
            Every future listing goes through these three checks before it can
            appear in this directory.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
          {VERIFICATION_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="space-y-2.5 rounded-2xl border border-[#EDE0DE] bg-[#FAF4F2]/80 p-4 sm:p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EED2D7] bg-[#F7E0E4] text-[#8F3F5E]">
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold tabular-nums text-[#8F3F5E]">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-display text-base font-semibold text-[#3D1833]">
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed text-[#5E4752]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Emergency Safety Note */}
      <footer className="flex items-start gap-2.5 rounded-2xl border border-[#E9C9C5] bg-[#FDF4F3] px-5 py-4 text-xs leading-relaxed text-[#7A2D27]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#9D3B32]" aria-hidden="true" />
        <p className="font-medium">
          For medical emergencies in India, call 112 or visit the nearest
          emergency department. This directory is not an emergency service.
        </p>
      </footer>
    </div>
  );
}
