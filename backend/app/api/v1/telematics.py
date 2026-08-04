from fastapi import APIRouter

router = APIRouter(prefix="/telematics", tags=["Fleet Telematics & Vehicle Diagnostics"])

@router.get("/vehicles")
async def get_telematics_vehicles():
    """Returns active vehicle fleet telematics parameters."""
    return [
        {
            "id": "TRK-01",
            "model": "DAF XF 530 Super Space",
            "plate": "01 | 777 AAA",
            "driver": "Jasur Rahimov",
            "status": "In Transit",
            "fuel_level": 84,
            "fuel_liters": 420,
            "tachograph_rest": "1h 40m qoldi"
        },
        {
            "id": "TRK-02",
            "model": "Volvo FH16 750 Globetrotter",
            "plate": "01 | 333 BBB",
            "driver": "Alisher Qodirov",
            "status": "Loading Cargo",
            "fuel_level": 62,
            "fuel_liters": 310,
            "tachograph_rest": "Tavsiya qilindi"
        },
        {
            "id": "TRK-03",
            "model": "MAN TGX 18.500 Efficient",
            "plate": "01 | 999 CCC",
            "driver": "Umidjon Sodiqov",
            "status": "Maintenance Alert",
            "fuel_level": 45,
            "fuel_liters": 225,
            "tachograph_rest": "2h 15m qoldi"
        }
    ]
