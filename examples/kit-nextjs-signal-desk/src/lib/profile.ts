export type Profile = {
  birth_date?: string;
  city?: string;
  country?: string;
  preferred_language?: string;
  workspace?: string;
  interests?: string[];
  company?: string;
  team_size?: number;
};

export function readProfile(claim: unknown): Profile {
  if (!claim || typeof claim !== 'object') return {};

  const profile = claim as Record<string, unknown>;
  const string = (key: keyof Profile, limit = 100) => {
    const value = profile[key];
    return typeof value === 'string' ? value.trim().slice(0, limit) || undefined : undefined;
  };
  const birthDate = string('birth_date');
  const birthday = birthDate && /^\d{4}-\d{2}-\d{2}$/.test(birthDate) ? new Date(birthDate) : undefined;
  const country = string('country', 2);
  const teamSize = profile.team_size;
  return {
    birth_date: birthday && !Number.isNaN(birthday.getTime()) &&
      birthday.toISOString().slice(0, 10) === birthDate ? birthDate : undefined,
    city: string('city'),
    country: country && /^[A-Z]{2}$/.test(country) ? country : undefined,
    preferred_language: string('preferred_language', 12),
    workspace: string('workspace', 32),
    interests: Array.isArray(profile.interests)
      ? profile.interests.filter((value): value is string => typeof value === 'string')
        .slice(0, 8).map((value) => value.slice(0, 32))
      : undefined,
    company: string('company'),
    team_size: typeof teamSize === 'number' && Number.isSafeInteger(teamSize) && teamSize > 0 ? teamSize : undefined,
  };
}

export function profileAge(birthDate?: string, asOf = new Date()) {
  if (!birthDate) return undefined;
  const today = asOf.toISOString().slice(0, 10);
  if (birthDate > today) return undefined;
  const years = Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4));
  return years - Number(today.slice(5) < birthDate.slice(5));
}

export function analyticsProfile(profile: Profile, asOf?: Date) {
  const age = profileAge(profile.birth_date, asOf);
  // Derive an audience signal at read time so it follows the shopper's birthday.
  const lower = age === undefined ? undefined : Math.floor(age / 10) * 10;
  return {
    ...(profile.country && { profile_country: profile.country }),
    ...(profile.preferred_language && { preferred_language: profile.preferred_language }),
    ...(profile.workspace && { workspace: profile.workspace }),
    ...(lower !== undefined && { age_band: `${lower}-${lower + 9}` }),
  };
}
