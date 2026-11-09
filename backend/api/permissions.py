from rest_framework import permissions

class IsOwnerOrReadOnly(permissions.BasePermission):
    """
    Lecture libre pour tout le monde. Écriture (update/delete) réservée
    au propriétaire de l'objet. Le champ propriétaire est détecté
    automatiquement parmi les noms utilisés dans nos modèles.

    Types de vérification :
        - Niveau objet (has_object_permission)

    Fonctionnement :
        - Méthodes SAFE_METHODS (GET, HEAD, OPTIONS) : Accès libre.
        - Méthodes d'écriture : Vérifie si l'utilisateur courant correspond
          à l'un des champs de la liste owner_fields présents sur l'objet.
    """

    owner_fields = (
        "created_by",
        "author",
        "submitted_by",
        "organizer",
        "sender",
        "recruiter",
        "reporter",
        "mentee",
        "moderator",
    )

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        for field in self.owner_fields:
            if hasattr(obj, field):
                return getattr(obj, field) == request.user
        return False


class IsSelfOrReadOnly(permissions.BasePermission):
    """
    Spécifique au modèle CustomUser : chaque utilisateur ne peut
    modifier ou supprimer que son propre compte (le staff garde tous les droits).

    Types de vérification :
        - Niveau objet (has_object_permission)

    Fonctionnement :
        - SAFE_METHODS autorisées pour tous.
        - Si l'utilisateur est membre du staff (is_staff), l'accès est accordé.
        - Sinon, l'objet (compte utilisateur) doit correspondre exactement à request.user.
    """

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        if request.user and request.user.is_staff:
            return True
        return obj == request.user


class IsProfileOwnerOrReadOnly(permissions.BasePermission):
    """
    Spécifique à Profile (OneToOne vers user, pas de champ 'author').

    Types de vérification :
        - Niveau objet (has_object_permission)

    Fonctionnement :
        - Lecture libre via SAFE_METHODS.
        - Restreint l'écriture au propriétaire légitime du profil (obj.user == request.user).
    """

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.user == request.user


class IsRecruiterOrReadOnly(permissions.BasePermission):
    """
    Seuls les recruteurs (ou le staff) peuvent créer/modifier des offres d'emploi.

    Types de vérification :
        - Niveau global (has_permission)

    Fonctionnement :
        - Lecture libre via SAFE_METHODS.
        - Écriture conditionnée à un utilisateur authentifié possédant soit
          is_staff = True, soit l'attribut can_recruit à True.
    """

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        if not request.user or not request.user.is_authenticated:
            return False
        return request.user.is_staff or getattr(request.user, "can_recruit", False)


class IsModeratorOrAdmin(permissions.BasePermission):
    """
    Réservé aux modérateurs/staff — utilisé pour la gestion des signalements.

    Types de vérification :
        - Niveau global (has_permission)

    Fonctionnement :
        - L'utilisateur doit impérativement être authentifié ET être
          soit membre du staff (is_staff), soit modérateur (is_moderator = True).
    """

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and (request.user.is_staff or getattr(request.user, "is_moderator", False))
        )


class IsConversationParticipant(permissions.BasePermission):
    """
    Seuls les participants d'une conversation peuvent la voir ou y écrire.

    Types de vérification :
        - Niveau objet (has_object_permission)

    Fonctionnement :
        - Détecte si l'objet est la conversation elle-même ou un message lié (via obj.conversation).
        - Vérifie que request.user fait partie de la liste des participants.
    """

    def has_object_permission(self, request, view, obj):
        conversation = obj if hasattr(obj, "participants") else obj.conversation
        return request.user in conversation.participants.all()


class ReadOnlyForNonStaff(permissions.BasePermission):
    """
    Utilisé pour Reputation : personne ne peut créer/modifier ses propres
    points via l'API, seul le staff (ou le backend via signals) le peut.

    Types de vérification :
        - Niveau global (has_permission)

    Fonctionnement :
        - Lecture (SAFE_METHODS) ouverte à tout utilisateur authentifié.
        - Écriture strictement réservée aux membres du staff (is_staff).
    """

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return bool(request.user and request.user.is_authenticated)
        return bool(request.user and request.user.is_staff)