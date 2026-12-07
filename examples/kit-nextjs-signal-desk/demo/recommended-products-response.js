(function () {
  const shopper = request?.params?.shopper;
  const audience = shopper?.accountType;
  if (audience !== 'business_buyer' && audience !== 'consumer') return {};

  let useCases;
  if (audience === 'business_buyer') useCases = ['meeting_rooms'];
  else if (shopper.workspace === 'hybrid') useCases = ['connectivity'];
  else if (shopper.workspace === 'home_office') useCases = ['personal_audio', 'ergonomics'];
  else if (shopper.workspace === 'office') useCases = ['desk_setup', 'remote_calls'];

  // Omit useCases when the experience should recommend any product for the audience.
  return useCases ? { schemaVersion: 1, audience, useCases } : { schemaVersion: 1, audience };
})();
