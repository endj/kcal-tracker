(function () {
    const EXAMPLE_VALID_INPUT = {
        name: "Chicken",
        kcalPer100g: 100,
        proteinPer100g: 23,
        carbsPer100g: 0,
        fatPer100g: 0
    }

    const REQUIRED_FIELDS = [
        "name",
        "kcalPer100g",
        "proteinPer100g",
        "carbsPer100g",
        "fatPer100g"
    ];

    function downloadJsonFile(data, fileName) {
        const blob = new Blob(
            [JSON.stringify(data, null, 2)],
            {type: "text/plain"}
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;

        document.body.appendChild(link);
        link.click();

        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }


    function validateFoodInput(data) {
        const errors = [];

        const jsonResult = _toJson(data)
        if (!jsonResult.valid) {
            errors.push("Input is not in JSON format");
            return {
                valid: false,
                isJson: false,
                errors: errors,
                exampleValidObject: EXAMPLE_VALID_INPUT
            }
        }
        const items = Array.isArray(jsonResult.data) ? jsonResult.data : [jsonResult.data];

        items.forEach((item, index) => {
            const label = Array.isArray(data)
                ? `Item ${index + 1}`
                : `Input`;

            if (typeof item !== "object" || item === null) {
                errors.push(
                    `${label}: must be an object or array of objects with fields: name, kcalPer100g, proteinPer100g, carbsPer100g, fatPer100g`
                );
                return;
            }

            REQUIRED_FIELDS.forEach((field) => {
                if (!(field in item)) {
                    errors.push(`${label}: missing required field "${field}"`);
                }
            });

            if (typeof item.name !== "string" || item.name.trim() === "") {
                errors.push(`${label}: "name" must be a non-empty text value`);
            }

            const numericFields = [
                "kcalPer100g",
                "proteinPer100g",
                "carbsPer100g",
                "fatPer100g"
            ];

            numericFields.forEach((field) => {
                if (typeof item[field] !== "number") {
                    errors.push(`${label}: "${field}" must be a number`);
                } else if (item[field] < 0) {
                    errors.push(`${label}: "${field}" cannot be negative`);
                }
            });
        });

        return {
            valid: errors.length === 0,
            isJson: true,
            errors,
            exampleValidObject: EXAMPLE_VALID_INPUT
        };
    }

    function _toJson(data) {
        try {
            return {data: JSON.parse(data), valid: true};
        } catch (e) {
            return {data: null, valid: false};
        }
    }
    async function copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            console.log("Copied to clipboard");
        } catch (err) {
            console.error("Failed to copy:", err);
        }
    }

    window.KCAL = window.KCAL || {};
    window.KCAL.data = {downloadJsonFile, validateFoodInput, copyToClipboard};
})();
