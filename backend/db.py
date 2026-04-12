import os
from pymongo import MongoClient


MONGO_URI = os.getenv("MONGO_URI", "mongodb://127.0.0.1:27017")
MONGO_DB_NAME = os.getenv("MONGO_DB_NAME", "ecobin")

client = MongoClient(MONGO_URI)
db = client[MONGO_DB_NAME]


def get_bins_collection():
    return db["bins"]


def get_alerts_collection():
    return db["alerts"]
