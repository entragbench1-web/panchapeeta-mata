from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdminUser(BasePermission):
    """Allow access only to admin, super_admin, or manager roles."""

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            request.user.role in ('super_admin', 'admin', 'manager')
        )


class IsSuperAdmin(BasePermission):
    """Allow access only to super_admin role."""

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            request.user.role == 'super_admin'
        )


class IsAdminOrReadOnly(BasePermission):
    """Read-only for authenticated users; write access for admins."""

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.method in SAFE_METHODS:
            return True
        return request.user.role in ('super_admin', 'admin', 'manager')


class IsOwnerOrAdmin(BasePermission):
    """Object-level: owner or admin can access."""

    def has_object_permission(self, request, view, obj):
        if request.user.role in ('super_admin', 'admin', 'manager'):
            return True
        # Assumes obj has a user or devotee_id field
        if hasattr(obj, 'submitted_by'):
            return obj.submitted_by == request.user
        if hasattr(obj, 'created_by'):
            return obj.created_by == request.user
        return False
