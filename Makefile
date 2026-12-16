.PHONY: build test demo grafico serve assets check clean
build:
	./bin/ara244 --version
test:
	node --test tests/*.test.ts
demo:
	./bin/ara244 demo
grafico:
	./bin/ara244 grafico assets/grafico.svg
serve:
	./bin/ara244 serve
assets:
	python3 tools/make_assets.py
check: test
	./bin/ara244 grafico /tmp/grafico-244.svg
	diff assets/grafico.svg /tmp/grafico-244.svg
	./bin/ara244 demo > /dev/null
	./bin/ara244 analisar exemplo/grupo-exemplo.json > /dev/null
clean:
	rm -rf node_modules dist
