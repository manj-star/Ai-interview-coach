from fastapi import APIRouter, HTTPException, UploadFile
from faster_whisper import WhisperModel

router = APIRouter()
model = None


def load_model():
    global model
    if model is None:
        model = WhisperModel("base.en", device="cpu", compute_type="int8")
    return model


@router.post("/transcribe")
def transcribe(file: UploadFile):
    try:
        segments, _ = load_model().transcribe(file.file)
        return {"text": " ".join(s.text.strip() for s in segments)}
    except Exception as error:
        print(error)
        raise HTTPException(500, "Could not convert speech to text.")


if __name__ == "__main__":
    load_model()
    print("Whisper ready")