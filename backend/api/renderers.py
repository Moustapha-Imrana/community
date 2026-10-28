from rest_framework import status
from rest_framework.renderers import JSONRenderer


class StandardJSONRenderer(JSONRenderer):
    """
    Enveloppe toutes les réponses de l'API dans une structure homogène :
    {"code": ..., "message": ..., "data": ...}

    - 'code'    : le status HTTP de la réponse (200, 201, 400, 404, ...)
    - 'message' : un message court et lisible. Il vient, dans l'ordre :
                  * d'une clé "message" renvoyée par la vue (succès),
                  * d'une clé "error" ou "detail" renvoyée par la vue ou par
                    DRF (erreurs : identifiants incorrects, 401, 429...),
                  * sinon d'un message générique correspondant au statut.
    - 'data'    : le contenu réel (objet, liste, page paginée, ou détails
                  d'erreur de validation). Vaut null s'il n'y a rien d'autre
                  à renvoyer que le message.

    Branché globalement via REST_FRAMEWORK['DEFAULT_RENDERER_CLASSES'].
    """

    MESSAGES = {
        200: "Succès",
        201: "Ressource créée avec succès",
        202: "Requête acceptée",
        204: "Suppression effectuée",
        400: "Requête invalide",
        401: "Authentification requise",
        403: "Accès refusé",
        404: "Ressource introuvable",
        405: "Méthode non autorisée",
        409: "Conflit avec l'état actuel de la ressource",
        415: "Type de contenu non supporté",
        429: "Trop de requêtes, réessayez plus tard",
        500: "Erreur interne du serveur",
    }

    def render(self, data, accepted_media_type=None, renderer_context=None):
        renderer_context = renderer_context or {}
        response = renderer_context.get("response")
        status_code = response.status_code if response is not None else 200

        # Une réponse 204 ne doit pas avoir de corps.
        if status_code == status.HTTP_204_NO_CONTENT:
            return b""

        # Déjà enveloppé : on ne le ré-enveloppe pas.
        if isinstance(data, dict) and set(data.keys()) == {"code", "message", "data"}:
            envelope = data
        else:
            message, data = self.extract_message(status_code, data)
            envelope = {"code": status_code, "message": message, "data": data}

        return super().render(envelope, accepted_media_type, renderer_context)

    def extract_message(self, status_code, data):
        message = self.get_message(status_code)

        if not isinstance(data, dict):
            return message, data

        if status_code >= 400:
            # {"error": "..."} ou {"detail": "..."} : le texte devient le message.
            custom = data.get("detail") or data.get("error")
            if isinstance(custom, str) and set(data.keys()) <= {"detail", "error"}:
                return str(custom), None
            # Erreurs de validation ({"password": [...]}) : restent dans data.
            return message, data

        # Succès : {"message": "...", ...} -> le texte devient le message.
        custom = data.get("message")
        if isinstance(custom, str):
            rest = {k: v for k, v in data.items() if k != "message"}
            return str(custom), (rest or None)

        return message, data

    def get_message(self, status_code):
        if status_code in self.MESSAGES:
            return self.MESSAGES[status_code]
        if status_code < 300:
            return "Succès"
        if status_code < 500:
            return "Erreur de requête"
        return "Erreur serveur"