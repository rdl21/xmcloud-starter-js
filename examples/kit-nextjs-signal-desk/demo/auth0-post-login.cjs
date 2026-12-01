exports.onExecutePostLogin = async (event, api) => {
  if (event.client.client_id !== event.secrets.SIGNAL_DESK_CLIENT_ID ||
      event.connection.name !== event.secrets.SIGNAL_DESK_CONNECTION) return;

  const namespace = 'https://signal-desk.example';
  api.idToken.setCustomClaim(`${namespace}/roles`, event.authorization?.roles ?? []);
  const { birth_date, city, country, preferred_language, workspace, interests, company, team_size } =
    event.user.user_metadata ?? {};
  api.idToken.setCustomClaim(`${namespace}/profile`, {
    birth_date, city, country, preferred_language, workspace, interests, company, team_size,
  });
};
