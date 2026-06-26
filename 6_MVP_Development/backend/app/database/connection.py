import uuid
from datetime import datetime

class MockColumn:
    def __init__(self, name):
        self.name = name
    def __eq__(self, other):
        return lambda instance: getattr(instance, self.name, None) == other
    def desc(self):
        return self

class MockBase:
    pass

Base = MockBase
engine = None

class MockQuery:
    def __init__(self, model_class, db_session):
        self.model_class = model_class
        self.db_session = db_session
        self.filters = []

    def filter(self, *criterion):
        self.filters.extend(criterion)
        return self

    def order_by(self, *args):
        return self

    def first(self):
        results = self.all()
        return results[0] if results else None

    def all(self):
        if self.model_class not in MockSession.store:
            return []
        items = list(MockSession.store[self.model_class].values())

        # Apply filters
        filtered_items = []
        for item in items:
            match = True
            for f in self.filters:
                if callable(f):
                    if not f(item):
                        match = False
                        break
            if match:
                filtered_items.append(item)

        # Sort by created_at desc if available
        if self.model_class.__name__ == "Conversation":
            filtered_items.sort(key=lambda x: getattr(x, "created_at", datetime.min), reverse=True)
        return filtered_items

    def count(self):
        return len(self.all())

class MockSession:
    # In-memory store shared across all sessions
    store = {} # {ModelClass: {id: obj}}

    def __init__(self):
        pass

    def add(self, obj):
        cls = obj.__class__
        if cls not in MockSession.store:
            MockSession.store[cls] = {}
        MockSession.store[cls][obj.id] = obj

    def commit(self):
        pass

    def refresh(self, obj):
        pass

    def query(self, model_class):
        return MockQuery(model_class, self)

    def delete(self, obj):
        cls = obj.__class__
        if cls in MockSession.store and obj.id in MockSession.store[cls]:
            del MockSession.store[cls][obj.id]

    def close(self):
        pass

def get_db():
    db = MockSession()
    try:
        yield db
    finally:
        db.close()
