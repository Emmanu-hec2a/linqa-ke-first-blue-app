from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .models import Wallet, EscrowHold, MpesaTransaction
from .serializers import WalletSerializer, EscrowHoldSerializer, MpesaTransactionSerializer

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def wallet_details(request):
    """Get user's wallet balance and active escrow holds."""
    wallet, _ = Wallet.objects.get_or_create(user=request.user)
    escrow_holds = EscrowHold.objects.filter(sender=request.user, status='held')
    recent_txs = MpesaTransaction.objects.filter(sender=request.user) | MpesaTransaction.objects.filter(receiver=request.user)
    
    return Response({
        'data': {
            'wallet': WalletSerializer(wallet).data,
            'escrow_holds': EscrowHoldSerializer(escrow_holds, many=True).data,
            'recent_activity': MpesaTransactionSerializer(recent_txs[:10], many=True).data
        }
    })

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def release_escrow(request, hold_id):
    """Manually release held funds to the receiver."""
    try:
        hold = EscrowHold.objects.get(id=hold_id, sender=request.user, status='held')
        # Logic to transfer funds would go here
        hold.status = 'released'
        hold.save()
        return Response({'message': 'Funds released successfully'})
    except EscrowHold.DoesNotExist:
        return Response({'error': 'Escrow hold not found'}, status=404)
