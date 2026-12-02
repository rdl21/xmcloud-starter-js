(function () {
  const locale = request?.params?.locale;
  if (locale !== 'es' && locale !== 'en') return {};

  const affinities = profile?.traits?.affinities?.workspace_topic ?? {};
  const ranked = Object.entries(affinities)
    .filter((entry) => Number.isFinite(entry[1]?.score) && entry[1].score > 0)
    .sort((a, b) => b[1].score - a[1].score);
  const [top, next] = ranked;
  if (!top || top[1].score === next?.[1].score) return {};

  const topic = top[0];
  if (topic !== 'meeting_rooms' && topic !== 'desk_setup') return {};

  const copy = {
    "es": {
      "meeting_rooms": {
        "title": "Planifica tu primera sala híbrida",
        "intro": "Empieza con una sala y prueba la configuración antes de aplicarla al resto.",
        "checklist": [
          "Confirma la distribución de la sala y el número de plazas.",
          "Comprueba las conexiones de audio y vídeo del ordenador anfitrión.",
          "Haz una llamada de prueba con alguien que se conecte a distancia."
        ],
        "primaryCta": {
          "label": "Abrir la guía de la sala piloto",
          "href": "/es/resources/meeting-rooms/plan-a-meeting-room-equipment-pilot"
        }
      },
      "desk_setup": {
        "title": "Prepara un escritorio con un solo cable",
        "intro": "Comprueba qué admite tu portátil antes de elegir una base USB-C.",
        "checklist": [
          "Comprueba si tu puerto USB-C admite salida de vídeo.",
          "Revisa cuánta potencia necesita el portátil para cargarse.",
          "Haz una lista de las pantallas y los periféricos que quieres conectar."
        ],
        "primaryCta": {
          "label": "Abrir la guía de configuración",
          "href": "/es/resources/desk-setup/one-cable-workspace"
        }
      }
    },
    "en": {
      "meeting_rooms": {
        "title": "Plan your first hybrid room",
        "intro": "Start with one room and test the setup before repeating it.",
        "checklist": [
          "Confirm the room layout and number of seats.",
          "Check the host computer’s audio and video connections.",
          "Run a test call with someone joining remotely."
        ],
        "primaryCta": {
          "label": "Open the meeting-room pilot guide",
          "href": "/en/resources/meeting-rooms/plan-a-meeting-room-equipment-pilot"
        }
      },
      "desk_setup": {
        "title": "Set up a one-cable workspace",
        "intro": "Check what your laptop supports before choosing a USB-C dock.",
        "checklist": [
          "Check whether your USB-C port supports video output.",
          "Check how much power your laptop needs to charge.",
          "List the displays and peripherals you want to connect."
        ],
        "primaryCta": {
          "label": "Open the setup guide",
          "href": "/en/resources/desk-setup/one-cable-workspace"
        }
      }
    }
  };

  return {
    schemaVersion: 1,
    action: 'open_setup_assistant',
    variantKey: topic === 'meeting_rooms' ? 'meeting_room_interest' : 'desk_setup_interest',
    locale,
    content: copy[locale][topic],
  };
})();
