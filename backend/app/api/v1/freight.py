import random
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.core.database import get_db
from app.models.freight import Freight

router = APIRouter(prefix="/freight", tags=["Freight Logistics & Escrow"])

@router.get("/", response_model=List[dict])
async def list_freights(db: AsyncSession = Depends(get_db)):
    """Retrieves active freight listings."""
    result = await db.execute(select(Freight))
    freights = result.scalars().all()
    if not freights:
        # Return initial seed demo data if table is fresh
        return [
            {
                "id": "LF-9842",
                "name": "Toshkent -> Samarqand Maishiy Texnika",
                "origin": "Toshkent",
                "destination": "Samarqand",
                "cargo_type": "Elektronika",
                "truck_type": "DAF XF 530 Tentra",
                "weight": 24000.0,
                "max_price": 1200.0,
                "status": "In Transit",
                "factory_name": "Samsung Electronics Uzbekistan",
                "driver_name": "Jasur Rahimov",
                "escrow_status": "Secured"
            },
            {
                "id": "LF-9843",
                "name": "Farg'ona -> Toshkent To'qimachilik Yuklari",
                "origin": "Farg'ona",
                "destination": "Toshkent",
                "cargo_type": "Tekstil",
                "truck_type": "Volvo FH16 750",
                "weight": 18000.0,
                "max_price": 850.0,
                "status": "Active",
                "factory_name": "Fergana Textile Group",
                "driver_name": "Alisher Qodirov",
                "escrow_status": "Pending"
            }
        ]
    return [
        {
            "id": f.id,
            "name": f.name,
            "origin": f.origin,
            "destination": f.destination,
            "cargo_type": f.cargo_type,
            "truck_type": f.truck_type,
            "weight": f.weight,
            "max_price": f.max_price,
            "status": f.status,
            "factory_name": f.factory_name,
            "driver_name": f.driver_name,
            "escrow_status": f.escrow_status
        }
        for f in freights
    ]
