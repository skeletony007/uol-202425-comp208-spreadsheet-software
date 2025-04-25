from flask import Flask, request, send_file
from flask_cors import CORS
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import io 

app = Flask(__name__)
CORS(app)

@app.route('/generate-chart', methods=["POST"])
def generate_chart():
    data = request.json
    title = data.get("chartTitle", "")
    labels = data.get("labels", [])
    values = data.get("values", [])
    chart_type = data.get("type", "bar")

    print(labels)
    print(values)

    if not labels or not values or len(labels) != len(values):
        return {"error": "Invalid label/data format"}, 400

    # Generate the plot
    fig, ax = plt.subplots()
    if chart_type == 'bar':
        ax.bar(labels, values)
    elif chart_type == 'line':
        ax.plot(labels, values, marker='o')
    elif chart_type == 'pie':
        if sum(values) == 0:
            return "Cannot generate pie chart with all zero or invalid values", 400
        ax.pie(values, labels=labels, autopct="%1.1f%%")
    else:
        return "Unsupported plot type", 400
    ax.set_title(title)

    # Save to in-memory file
    buf = io.BytesIO()
    plt.savefig(buf, format='png')
    buf.seek(0)
    plt.close(fig)

    return send_file(buf, mimetype='image/png')

@app.route('/test-chart')
def test_chart():
    labels = ['A', 'B', 'C']
    values = [5, 10, 15]

    fig, ax = plt.subplots()
    ax.bar(labels, values)
    ax.set_title("Test Bar Chart")

    buf = io.BytesIO()
    plt.savefig(buf, format='png')
    buf.seek(0)
    plt.close(fig)

    return send_file(buf, mimetype='image/png')

if __name__ == '__main__':
    import os
    port = int(os.environ.get("PORT", 5000))
    app.run(host='0.0.0.0', port=port)