import re

def verify_abha_id(abha_id: str) -> bool:
    """
    Mock verification of an ABHA ID.
    Real ABHA numbers are 14 digits, often formatted as XX-XXXX-XXXX-XXXX.
    """
    if not abha_id:
        return False # ABHA is optional
        
    # Remove hyphens to check raw digits
    clean_id = abha_id.replace("-", "")
    
    # Check if it's exactly 14 digits
    if len(clean_id) == 14 and clean_id.isdigit():
        return True
    
    return False

def mock_abdm_api_call(abha_id: str):
    """
    Simulates the ABDM Sandbox API response.
    In a real scenario, this would make an HTTP request to the ABDM gateway.
    """
    if verify_abha_id(abha_id):
        return {
            "status": "SUCCESS",
            "message": "ABHA ID verified successfully.",
            "abha_number": abha_id
        }
    else:
        return {
            "status": "FAILED",
            "message": "Invalid ABHA ID format. Must be 14 digits.",
            "abha_number": None
        }