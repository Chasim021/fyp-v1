from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.ws import manager
from app.db.base import get_session
from app.db.models.job import Job
import json

router = APIRouter()

@router.websocket("/{job_id}")
async def websocket_endpoint(websocket: WebSocket, job_id: str, db: AsyncSession = Depends(get_session)):
    await manager.connect(websocket, job_id)
    try:
        # Load chat history and send to client
        job = await db.get(Job, job_id)
        if job and job.messages:
            await websocket.send_json({"type": "history", "messages": job.messages})

        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            
            # Save to DB
            job = await db.get(Job, job_id)
            if job:
                new_messages = list(job.messages)
                new_messages.append(message)
                job.messages = new_messages
                await db.commit()
            
            # Broadcast the message
            message["type"] = "new_message"
            await manager.broadcast(job_id, message)
    except WebSocketDisconnect:
        manager.disconnect(websocket, job_id)
