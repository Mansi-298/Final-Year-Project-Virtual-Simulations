from flask import Blueprint
from db import db


marketplace_bp = Blueprint("marketplace", __name__)


def _seed_if_empty():
    collection = db["marketplace_products"]
    if collection.count_documents({}) > 0:
        return
    collection.insert_many(
        [
            {
                "title": "Bottle Planter",
                "category": "Plastic",
                "description": "Recycled PET bottle repurposed into a vibrant hanging planter with fresh flowers.",
                "materials": "Recycled plastic bottle, plant soil",
                "artisan": "EcoBloom Studio",
                "price": "$28",
                "image": "/images/bottle-planter.jpg",
                "eco_impact": "1 plastic bottle diverted from landfill"
            },
            {
                "title": "Tin Can Holder",
                "category": "Metal",
                "description": "Decorative desk organizer made from upcycled tin cans, hand-painted with playful owl designs.",
                "materials": "Recycled tin cans, paint",
                "artisan": "CraftCan Collective",
                "price": "$22",
                "image": "/images/tin-can-holder.jpg",
                "eco_impact": "3 tin cans repurposed"
            },
            {
                "title": "Paper Lamp",
                "category": "Paper",
                "description": "Ambient hanging lamp created from folded recycled paper, perfect for soft, sustainable lighting.",
                "materials": "Recycled paper, LED bulb",
                "artisan": "PaperGlow Works",
                "price": "$35",
                "image": "/images/paper-lamp.jpg",
                "eco_impact": "50 sheets of paper saved from landfill"
            },

            {
                "title": "Ocean Whisper Vase",
                "category": "Plastic",
                "description": "Elegant floor vase crafted from 200+ recycled plastic bottles, hand-painted with ocean-inspired motifs. Each piece tells a story of marine conservation.",
                "materials": "Recycled PET bottles, acrylic paint",
                "artisan": "Marina EcoArts",
                "price": "$89",
                "image": "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80",
                "eco_impact": "200 bottles diverted from landfill"
            },
            {
                "title": "Urban Mosaic Mirror",
                "category": "Glass",
                "description": "Stunning wall mirror framed with thousands of colorful glass shards from recycled bottles. Each piece is uniquely arranged like a modern art installation.",
                "materials": "Recycled glass bottles, copper wire, wood frame",
                "artisan": "GlassRoots Collective",
                "price": "$145",
                "image": "https://images.unsplash.com/photo-1615800002234-28b7e4f6d4c6?auto=format&fit=crop&w=800&q=80",
                "eco_impact": "50+ glass bottles repurposed"
            },
            {
                "title": "Paper Dreams Chandelier",
                "category": "Paper",
                "description": "Mesmerizing hanging light fixture made from 500+ recycled paper sheets, folded into intricate geometric patterns that dance with light.",
                "materials": "Recycled office paper, LED lights, metal frame",
                "artisan": "PaperAlchemy Studio",
                "price": "$220",
                "image": "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80",
                "eco_impact": "500 sheets of paper saved from landfill"
            },
            {
                "title": "Metal Memory Sculpture",
                "category": "Metal",
                "description": "Abstract wall sculpture forged from recycled aluminum cans, each dent and curve telling the story of its previous life as beverage containers.",
                "materials": "Recycled aluminum cans, steel base",
                "artisan": "MetalMuse Creations",
                "price": "$75",
                "image": "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80",
                "eco_impact": "100+ aluminum cans repurposed"
            },
            {
                "title": "Fabric of Life Tapestry",
                "category": "Fabric",
                "description": "Vibrant wall hanging woven from discarded clothing and textiles, creating a colorful mosaic that celebrates the lifecycle of fabric waste.",
                "materials": "Recycled clothing, natural dyes, wooden frame",
                "artisan": "ThreadBare Artists",
                "price": "$180",
                "image": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80",
                "eco_impact": "20+ garments given new life"
            },
            {
                "title": "Wood Spirit Planter",
                "category": "Wood",
                "description": "Living planter carved from reclaimed pallet wood, featuring intricate nature-inspired carvings that bring discarded wood back to life.",
                "materials": "Reclaimed pallet wood, natural oil finish",
                "artisan": "WoodWhisper Crafts",
                "price": "$95",
                "image": "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=80",
                "eco_impact": "1 pallet saved from landfill"
            },
            {
                "title": "Circuit Dreams Jewelry",
                "category": "Electronics",
                "description": "Unique pendant necklace featuring recycled circuit boards transformed into wearable art, with embedded LED lights that glow softly.",
                "materials": "Recycled circuit boards, copper wire, battery",
                "artisan": "CircuitSoul Designs",
                "price": "$65",
                "image": "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80",
                "eco_impact": "5+ circuit boards repurposed"
            },
            {
                "title": "Tire Tread Bench",
                "category": "Rubber",
                "description": "Comfortable outdoor bench upholstered with recycled tire tread, featuring unique patterns from the tires' journey on the road.",
                "materials": "Recycled tire tread, reclaimed wood frame",
                "artisan": "RubberRoots Furniture",
                "price": "$320",
                "image": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80",
                "eco_impact": "4 tires diverted from landfill"
            },
            {
                "title": "Plastic Rainbow Wind Chimes",
                "category": "Plastic",
                "description": "Musical wind chimes crafted from colorful plastic waste, each piece carefully selected and tuned to create harmonious melodies.",
                "materials": "Recycled plastic containers, metal chimes",
                "artisan": "PlasticHarmony Arts",
                "price": "$45",
                "image": "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80",
                "eco_impact": "30+ plastic containers repurposed"
            }
        ]
    )


def _ensure_local_images():
    collection = db["marketplace_products"]
    updates = [
        ("Bottle Planter", "/images/bottle-planter.jpg"),
        ("Tin Can Holder", "/images/tin-can-holder.jpg"),
        ("Paper Lamp", "/images/paper-lamp.jpg"),
    ]
    for title, image in updates:
        collection.update_one({"title": title}, {"$set": {"image": image}})


@marketplace_bp.get("/marketplace")
def get_marketplace_items():
    _seed_if_empty()
    _ensure_local_images()
    items = list(db["marketplace_products"].find({}, {"_id": 0}))
    return {"items": items}
