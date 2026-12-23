import importlib.util
import os
import sys
import unittest
import uuid

APP_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if APP_DIR not in sys.path:
    sys.path.insert(0, APP_DIR)

HAS_FLASK = importlib.util.find_spec("flask") is not None


class TestValidationHelpers(unittest.TestCase):
    """Tests for upload and result-ID validation rules."""

    def test_uuid_validation_blocks_path_traversal(self):
        valid_id = str(uuid.uuid4())
        self.assertEqual(str(uuid.UUID(valid_id)), valid_id)
        for bad_id in ["", "../uploads", "../../etc/passwd", "not-a-uuid", valid_id.upper()]:
            if HAS_FLASK:
                import app as flask_app
                self.assertFalse(flask_app.is_valid_result_id(bad_id))
            else:
                try:
                    parsed = str(uuid.UUID(bad_id))
                    self.assertNotEqual(parsed, bad_id)
                except ValueError:
                    pass


@unittest.skipUnless(HAS_FLASK, "Flask is not installed in this environment")
class TestFlaskEndpoints(unittest.TestCase):
    def setUp(self):
        import app as flask_app
        flask_app.app.config["TESTING"] = True
        self.client = flask_app.app.test_client()
        self.flask_app = flask_app

    def test_allowed_file_extensions(self):
        self.assertTrue(self.flask_app.allowed_file("scan.png"))
        self.assertTrue(self.flask_app.allowed_file("scan.JPG"))
        self.assertFalse(self.flask_app.allowed_file("script.py"))
        self.assertFalse(self.flask_app.allowed_file("no_extension"))

    def test_health_endpoint(self):
        resp = self.client.get("/health")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.get_json(), {"status": "ok"})

    def test_results_rejects_traversal_and_malformed_params(self):
        resp = self.client.get("/results?id=../../etc/passwd&confidence=abc&tumor=xyz")
        self.assertEqual(resp.status_code, 302)

    def test_analyze_missing_file_redirects(self):
        resp = self.client.post("/analyze", data={})
        self.assertEqual(resp.status_code, 302)


if __name__ == "__main__":
    unittest.main()
