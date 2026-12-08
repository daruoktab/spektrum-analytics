export function accessCode(env) {
  return env.SPEKTRUM_ACCESS_CODE ?? env.INTERVIEW_CODE;
}
