from rest_framework import status
from rest_framework.renderers import JSONRenderer


class StandardJSONRenderer(JSONRenderer):
    """
    Enveloppe systématiquement toutes les réponses de l'API dans une
    structure homogène : {"code": ..., "message": ..., "data": ...}

    - 'code'    : le status HTTP de la réponse (200, 201, 400, 404, ...)
    - 'message' : un message court et lisible correspondant au statut
    - 'data'    : le contenu réel (objet, liste, page paginée, ou détails
                  d'erreur en cas d'échec — la structure reste la même
                  qu'on soit en succès ou en erreur)

    Branché globalement via REST_FRAMEWORK['DEFAULT_RENDERER_CLASSES']
    dans settings.py : s'applique donc à TOUTES les vues DRF (ViewSets,
    RegisterView, etc.) sans avoir à toucher chaque vue individuellement.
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
        response = renderer_context.get('response')
        status_code = response.status_code if response is not None else 200

        # Respecte la norme HTTP : une réponse 204 ne doit pas avoir de corps.
        if status_code == status.HTTP_204_NO_CONTENT:
            return b''

        # Si drf-yasg ou une autre vue a déjà produit cette structure
        # exacte (ex: schema Swagger si jamais il passait par ce renderer),
        # on ne la ré-enveloppe pas une deuxième fois.
        if isinstance(data, dict) and set(data.keys()) == {'code', 'message', 'data'}:
            envelope = data
        else:
            envelope = {
                'code': status_code,
                'message': self.get_message(status_code),
                'data': data,
            }

        return super().render(envelope, accepted_media_type, renderer_context)

    def get_message(self, status_code):
        if status_code in self.MESSAGES:
            return self.MESSAGES[status_code]
        if status_code < 300:
            return "Succès"
        if status_code < 500:
            return "Erreur de requête"
        return "Erreur serveur"