/** Goes through the onboarding of Home Assistant and signs the browser in. */

import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

export const STATE = ".cache/signed-in.json";

export default async function setup(config) {
  const url = config.projects[0].use.baseURL;
  const post = async (path, body, token) => {
    const response = await fetch(url + path, {
      method: "POST",
      headers: token && { Authorization: `Bearer ${token}` },
      body: body instanceof URLSearchParams ? body : JSON.stringify(body),
    });
    if (!response.ok) throw new Error(`${path}: ${response.status} ${await response.text()}`);
    return response.json();
  };
  const client = { client_id: `${url}/` };
  const { auth_code: code } = await post("/api/onboarding/users", {
    ...client,
    name: "Teszt",
    username: "teszt",
    password: "only-for-tests",
    language: "hu",
  });
  const tokens = await post(
    "/auth/token",
    new URLSearchParams({ ...client, grant_type: "authorization_code", code }),
  );
  for (const [step, body] of [
    ["core_config", {}],
    ["analytics", {}],
    ["integration", { ...client, redirect_uri: `${url}/` }],
  ]) {
    await post(`/api/onboarding/${step}`, body, tokens.access_token);
  }
  const hassTokens = { ...tokens, hassUrl: url, clientId: `${url}/`, expires: 0 };
  const localStorage = [{ name: "hassTokens", value: JSON.stringify(hassTokens) }];
  await mkdir(dirname(STATE), { recursive: true });
  await writeFile(STATE, JSON.stringify({ cookies: [], origins: [{ origin: url, localStorage }] }));
}
