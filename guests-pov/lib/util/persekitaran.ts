export function urlApp(): string {
  return (process.env.NEXT_PUBLIC_URL_APP ?? "http://localhost:3100").replace(/\/$/, "");
}

/** URL landing page (asal pertama dalam env ASAL_LANDING), untuk pautan sumber di admin. */
export function urlLanding(): string | null {
  return (process.env.ASAL_LANDING ?? "").split(",")[0]?.trim().replace(/\/$/, "") || null;
}

export function rahsiaApp(): string {
  const r = process.env.RAHSIA_APP;
  if (!r || r.length < 32) throw new Error("RAHSIA_APP mesti ditetapkan (>= 32 aksara)");
  return r;
}

export const pautan = {
  upload: (slug: string) => `${urlApp()}/u/${slug}`,
  galeri: (token: string) => `${urlApp()}/g/${token}`,
  kad: (token: string) => `${urlApp()}/kad/${token}`,
  slaid: (token: string) => `${urlApp()}/s/${token}`,
  bayar: (token: string) => `${urlApp()}/bayar/${token}`,
  invois: (token: string) => `${urlApp()}/invois/${token}`,
};
